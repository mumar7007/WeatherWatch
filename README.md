# WeatherWatch 🚨
### Distributed Multi-Agent Crisis Routing Platform
**Built for the Google Antigravity Hackathon (Challenge 3) | Location Focus: Islamabad Capital Territory**

Metropolitans like Islamabad face highly volatile flash floods and traffic gridlocks, but response systems remain fragmented and reactive. **WeatherWatch** is an advanced, distributed multi-agent command-and-control engine powered by **Google Antigravity** and **Gemini 3 Flash**. It ingests chaotic, multi-lingual social signals, cross-correlates them with real hardware environmental telemetry, maps optimized rescue coordinates, and simulates mitigation tactics.

---

## 🧠 Core Innovation: The Distributed Blackboard Architecture
Unlike traditional monolithic chatbot architectures or chaotic peer-to-peer agent chats, WeatherWatch implements a strictly deterministic **Blackboard Pattern** broken into **4 sequential programmatic API handshakes**. 

Every step of the incident lifecycle executes an isolated API gateway mutation, logging its logical trade-offs back to a centralized state array:


```
[Incoming Raw Input] ──> [1. Signal Scout] ──> [2. Crisis Analyst] ──> [3. Response Coordinator] ──> [4. Simulation Executor] ──> [Final State Visualized]
```

1. **Signal Scout Agent (`/api/v1/agent/scout`):** The ingestion layer. Natively normalizes Roman Urdu text tokens and parses geographic markers (e.g., "G-10 double road", "Markaz") without predicting severity.
2. **Crisis Analyst Agent (`/api/v1/agent/analyst`):** The truth verifier. Cross-references citizen complaints with active telemetry data. If a disparity is detected (e.g., social panic but 0mm rainfall), it executes an automated "False Alarm" protocol.
3. **Response Coordinator Agent (`/api/v1/agent/coordinator`):** The tactical planner. Reads the static spatial infrastructure database to find available 1122 stations or clinics, enforcing strict priority lanes for emergency vectors over civilian detours.
4. **Simulation Executor Agent (`/api/v1/agent/executor`):** The state mutator. Mocks downstream script executions and calculates post-mitigation congestion deltas for frontend rendering.

---

## 💻 Tech Stack
- **Orchestration & AI Processing:** Google Antigravity IDE Workspace (`gemini-3-flash`)
- **Backend API Gateway:** Python 3.11 / FastAPI / Uvicorn / Google Gen AI SDK
- **Frontend App Dashboard:** React Native (Expo framework)
- **Spatial Ground Truth Data:** Overpass QL / OpenStreetMap (Islamabad Healthcare Nodes)

---

## 🏃‍♂️ Quickstart (Backend Gateway Deployment)
```bash
# Navigate to backend environment
cd backend

# Install dependencies
pip install google-genai fastapi uvicorn pydantic

# Inject your Google API Key
export GEMINI_API_KEY="your_actual_api_key_here"

# Boot the gateway server
uvicorn main:app --reload
```

*The API gateway will be running locally at `http://localhost:8000`. Ensure your Expo app points its network requests to this endpoint.*

---

## 📈 Hackathon Evaluation Criteria Alignment

* **Use of Google Antigravity (25%):** System execution relies completely on the structured system instructions and context configurations of the Antigravity engine.
* **Agentic Reasoning & Workflow (20%):** Handled via 4 sequential API checkpoints allowing the frontend to trace the AI's internal monologue step-by-step.
* **Situation Detection & Localization (20%):** Custom multi-lingual entity extraction engine parsing regional language variations (Roman Urdu) and grounding them in real geographic nodes.
* **Action Simulation (15%):** Delivers a concrete mathematical "Before vs. After" delta array representing simulated congestion drops.
