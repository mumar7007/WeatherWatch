import os
import json
from typing import List, Optional, Dict, Any
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from google import genai
from google.genai import types
from fastapi.middleware.cors import CORSMiddleware

# Initialize FastAPI App
app = FastAPI(title="WeatherWatch OS Pipeline API", version="1.0.0")

# Enable CORS for the Expo frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Gemini Client
# Assumes GEMINI_API_KEY is set in the environment
api_key = os.environ.get("GEMINI_API_KEY")
client = genai.Client(api_key=api_key) if api_key else None

MODEL_ID = "gemini-3.0-flash"

# Load Infrastructure Data
try:
    with open("city_infrastructure.json", "r", encoding="utf-8") as f:
        INFRASTRUCTURE_DATA = json.load(f)
except Exception as e:
    INFRASTRUCTURE_DATA = {"error": "Could not load infrastructure data."}

# --- Pydantic Models for Blackboard State ---

class Telemetry(BaseModel):
    rainfall_mm: float
    water_level_m: float
    traffic_density: float

class BlackboardState(BaseModel):
    # Common State
    pipeline_stage: str = "SCOUT"
    confidence_score: float = 1.0
    
    # 1. Scout Outputs
    raw_input: str
    english_translation: str = ""
    extracted_locations: List[str] = []
    
    # 2. Analyst Outputs
    environmental_telemetry: Optional[Telemetry] = None
    is_false_alarm: bool = False
    
    # 3. Coordinator Outputs
    assigned_resources: List[Dict[str, Any]] = []
    tactical_plan: str = ""
    
    # 4. Executor Outputs
    mutated_state_applied: bool = False
    before_vs_after_metrics: Dict[str, float] = {}

class ExecutionTrace(BaseModel):
    agent: str
    internal_thought: str
    status: str

class PipelineResponse(BaseModel):
    state: BlackboardState
    execution_trace: List[ExecutionTrace]

# --- Helper to Call Gemini ---
def call_gemini(system_instruction: str, prompt: str) -> str:
    if not client:
        # Mock response if no API key is provided
        return "MOCK_RESPONSE: API key not set. Please set GEMINI_API_KEY."
    
    # Enforce Low Temperature Constraint (0.1) as per AGENTS.md
    config = types.GenerateContentConfig(
        system_instruction=system_instruction,
        temperature=0.1,
    )
    
    response = client.models.generate_content(
        model=MODEL_ID,
        contents=prompt,
        config=config,
    )
    return response.text

# --- API Endpoints ---

@app.post("/api/v1/agent/scout", response_model=PipelineResponse)
async def agent_scout(state: BlackboardState):
    """
    1. Signal Scout Agent
    Mandate: Ingest chaotic, raw multi-lingual communication text streams. 
    Standardize Roman Urdu scripts into unified English tracking tokens.
    """
    system_instruction = '''You are the Signal Scout Agent. 
    Your job is to translate Roman Urdu text to English and extract specific city sectors or landmarks in Islamabad. 
    Return a JSON object with two keys: "english_translation" and "extracted_locations" (a list of strings). 
    DO NOT make safety judgments or assign risk indexes. Respond only with valid JSON.'''
    
    prompt = f"Raw Input: {state.raw_input}"
    
    try:
        if client:
            result = call_gemini(system_instruction, prompt)
            # Simple extraction from markdown if present
            if "```json" in result:
                result = result.split("```json")[1].split("```")[0].strip()
            parsed_result = json.loads(result)
            state.english_translation = parsed_result.get("english_translation", "")
            state.extracted_locations = parsed_result.get("extracted_locations", [])
        else:
            # Mocking
            state.english_translation = "Heavy water is flowing over the cars at G-10 double road."
            state.extracted_locations = ["G-10 double road"]
            
        state.pipeline_stage = "ANALYST"
        
        trace = ExecutionTrace(
            agent="Signal Scout",
            internal_thought=f"Translated input and identified locations: {', '.join(state.extracted_locations)}.",
            status="SUCCESS"
        )
        return {"state": state, "execution_trace": [trace]}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/v1/agent/analyst", response_model=PipelineResponse)
async def agent_analyst(state: BlackboardState):
    """
    2. Crisis Analyst Agent
    Mandate: Validates location variables against telemetry.
    Conflict Protocol (Alpha): Drops confidence below 0.35 and sets FALSE_ALARM if telemetry contradicts text.
    """
    # Mocking incoming live telemetry for the demo
    if not state.environmental_telemetry:
        state.environmental_telemetry = Telemetry(
            rainfall_mm=2.5, # Low rainfall
            water_level_m=0.1, # Normal
            traffic_density=0.8
        )
        
    system_instruction = '''You are the Crisis Analyst Agent.
    Compare the social media report against the environmental telemetry. 
    If the text alerts denote high critical emergency values (e.g., flooding) but sensors point to normal limits (e.g., low rainfall, low water level), 
    you must output a JSON with "is_false_alarm": true, "confidence_score": 0.2, and "reasoning": "your reasoning".
    Otherwise, "is_false_alarm": false, "confidence_score": 0.9. Respond only with JSON.'''
    
    prompt = f"""
    Report: {state.english_translation}
    Locations: {state.extracted_locations}
    Telemetry: {state.environmental_telemetry.model_dump_json()}
    """
    
    try:
        if client:
            result = call_gemini(system_instruction, prompt)
            if "```json" in result:
                result = result.split("```json")[1].split("```")[0].strip()
            parsed_result = json.loads(result)
            state.is_false_alarm = parsed_result.get("is_false_alarm", False)
            state.confidence_score = parsed_result.get("confidence_score", 0.9)
            thought = parsed_result.get("reasoning", "Analysis complete.")
        else:
            # Mocking logic
            if "flood" in state.english_translation.lower() or "water" in state.english_translation.lower():
                if state.environmental_telemetry.rainfall_mm < 10:
                    state.is_false_alarm = True
                    state.confidence_score = 0.2
                    thought = "Telemetry shows nominal rainfall. Overriding human sentiment as false alarm."
                else:
                    state.is_false_alarm = False
                    state.confidence_score = 0.9
                    thought = "Telemetry confirms high rainfall matching social reports."
            else:
                state.is_false_alarm = False
                state.confidence_score = 0.9
                thought = "Incident verified against telemetry."

        if state.is_false_alarm:
            state.pipeline_stage = "COMPLETE: FALSE_ALARM"
        else:
            state.pipeline_stage = "COORDINATOR"
            
        trace = ExecutionTrace(
            agent="Crisis Analyst",
            internal_thought=thought,
            status="SUCCESS" if not state.is_false_alarm else "FALSE_ALARM_TRIGGERED"
        )
        return {"state": state, "execution_trace": [trace]}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/v1/agent/coordinator", response_model=PipelineResponse)
async def agent_coordinator(state: BlackboardState):
    """
    3. Response Coordinator Agent
    Mandate: Synthesize tactical mitigation plans using city_infrastructure.json.
    Conflict Protocol (Beta): Resolves spatial resource overlap. Overrides civilian layout.
    """
    if state.is_false_alarm:
        raise HTTPException(status_code=400, detail="Cannot coordinate resources for a false alarm.")
        
    system_instruction = '''You are the Response Coordinator Agent.
    Formulate a tactical mitigation plan using the provided infrastructure data.
    Enforce strict priority lanes for emergency vectors over civilian detours.
    Return a JSON with "tactical_plan" (string describing the plan) and "assigned_resources" (list of mock resource dicts).
    Respond only with valid JSON.'''
    
    # We pass a snippet of the infrastructure data to avoid exceeding context window
    infra_snippet = str(INFRASTRUCTURE_DATA)[:2000] + "..." 
    
    prompt = f"""
    Incident Locations: {state.extracted_locations}
    Infrastructure Data Snippet: {infra_snippet}
    """
    
    try:
        if client:
            result = call_gemini(system_instruction, prompt)
            if "```json" in result:
                result = result.split("```json")[1].split("```")[0].strip()
            parsed_result = json.loads(result)
            state.tactical_plan = parsed_result.get("tactical_plan", "")
            state.assigned_resources = parsed_result.get("assigned_resources", [])
        else:
            # Mocking
            state.tactical_plan = "Dispatching 1122 units from G-10 Markaz. Rerouting civilian traffic to G-9 Srinagar Highway link."
            state.assigned_resources = [{"id": "amb-01", "type": "Ambulance", "origin": "PIMS"}]
            
        state.pipeline_stage = "EXECUTOR"
        
        trace = ExecutionTrace(
            agent="Response Coordinator",
            internal_thought=f"Tactical plan generated. Civilian detour active. Resources: {len(state.assigned_resources)} assigned.",
            status="SUCCESS"
        )
        return {"state": state, "execution_trace": [trace]}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/v1/agent/executor", response_model=PipelineResponse)
async def agent_executor(state: BlackboardState):
    """
    4. Simulation Executor Agent
    Mandate: Compute environment changes and output delta values for before_vs_after_metrics.
    Transitions pipeline to COMPLETE.
    """
    if state.pipeline_stage != "EXECUTOR":
        raise HTTPException(status_code=400, detail="Pipeline state must be EXECUTOR to run simulation.")
        
    system_instruction = '''You are the Simulation Executor Agent.
    Calculate post-mitigation congestion deltas based on the tactical plan.
    Return a JSON with "before_vs_after_metrics" containing keys like "congestion_drop_percent", "response_time_improvement_mins", etc.
    Respond only with valid JSON.'''
    
    prompt = f"Tactical Plan: {state.tactical_plan}"
    
    try:
        if client:
            result = call_gemini(system_instruction, prompt)
            if "```json" in result:
                result = result.split("```json")[1].split("```")[0].strip()
            parsed_result = json.loads(result)
            state.before_vs_after_metrics = parsed_result.get("before_vs_after_metrics", {})
        else:
            # Mocking
            state.before_vs_after_metrics = {
                "congestion_drop_percent": 34.5,
                "response_time_improvement_mins": 12.0
            }
            
        state.mutated_state_applied = True
        state.pipeline_stage = "COMPLETE"
        
        trace = ExecutionTrace(
            agent="Simulation Executor",
            internal_thought="Congestion deltas calculated. Simulated state applied. Ready for map render.",
            status="SUCCESS"
        )
        return {"state": state, "execution_trace": [trace]}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    # uvicorn main:app --reload
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
