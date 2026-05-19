# WeatherWatch: Distributed Multi-Agent Manifest

This document details the operational mandates, boundary limits, and conflict resolution rules applied to each segment of the WeatherWatch pipeline execution.

## 1. Global System Guardrails
- **State Mutability:** No agent is permitted to write directly to another agent. State persistence must exclusively update the central `Blackboard` state structure passed through HTTP requests.
- **Low Temperature Constraint:** All Gemini 3 Flash execution sessions are initialized at a temperature coefficient of `0.1` to maximize deterministic outputs and completely halt text generation drift.

---

## 2. Agent Operational Protocols

### 🔍 Signal Scout Agent
- **Endpoint:** `/api/v1/agent/scout`
- **Mandate:** Ingest chaotic, raw multi-lingual communication text streams. Standardize Roman Urdu scripts (e.g., converts "pani gaariyon ke uper se guzar raha hai" → heavy flooding signals) into unified English tracking tokens. Extract specific city sectors or landmark nodes.
- **Hard Boundary:** Strict isolation rules apply. This agent is restricted from making safety judgments, assigning risk indexes, or triggering resource dispatch calls.

### 📊 Crisis Analyst Agent
- **Endpoint:** `/api/v1/agent/analyst`
- **Mandate:** Act as the validation circuit. It pulls the location variables parsed by the Signal Scout and queries the incoming live telemetry object (`environmental_telemetry`).
- **Conflict Protocol (Alpha):** If text alerts denote high critical emergency values, but environmental sensors point to normal or nominal limits, the agent must override the human sentiment, drop the global `confidence_score` below `0.35`, and flag the pipeline state as `COMPLETE: FALSE_ALARM`.

### 🛠️ Response Coordinator Agent
- **Endpoint:** `/api/v1/agent/coordinator`
- **Mandate:** Synthesize tactical mitigation plans. It matches validated critical events with real healthcare and emergency dispatch points available in `city_infrastructure.json`. 
- **Conflict Protocol (Beta):** Resolves spatial resource overlap. If an incoming rescue vehicle path calculated via closest coordinates overlaps with a planned civilian detour route, the coordinator overrides the civilian layout, forces standard cars to recalculate around a sub-optimal route, and locks down the corridor for emergency priority.

### 🚀 Simulation Executor Agent
- **Endpoint:** `/api/v1/agent/executor`
- **Mandate:** Compute environment changes. Reads the assigned tactical plan and updates the traffic segments in the network layer. It outputs the modified data parameters and generates optimized delta values for `before_vs_after_metrics`.
- **Pipeline Completion:** Marks `mutated_state_applied` as true and transitions `pipeline_stage` to `COMPLETE` to signal the mobile UI dashboard that the final render can run.
