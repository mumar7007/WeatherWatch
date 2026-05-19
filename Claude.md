# CONTEXT: WeatherWatch (React Native App + FastAPI Backend)
We are coding under a strict hackathon deadline. Every line of code written must focus on high-impact, functional UI and clean API orchestration pipelines. 

# TECH STACK ARCHITECTURE
- **Backend:** FastAPI managing 4 sequential API post endpoints (`/scout`, `/analyst`, `/coordinator`, `/executor`).
- **Frontend:** React Native (Expo) tracking state sequentially across those 4 handshakes.

# CODING DIRECTIVES FOR ASSISTANT
1. **Never Write Databases:** Do not suggest SQLite, Postgres, Firebase, or AsyncStorage caching mechanisms. All app workflows operate purely using React state vectors and memory payloads.
2. **Sequential Handshake Implementation:** When building the mobile dashboard triggers, ensure the app triggers the backend endpoints one after the other. Do not bundle them into a single call. The UI must render the state output of each endpoint sequentially.
3. **The Terminal Component UI:** Prioritize the development of an `<AgentTraceTerminal />` component. It must styled as a dark, mono-spaced hacker console that appends rows from the incoming `execution_trace` array line-by-line as they complete, explicitly flashing the `agent`, `internal_thought`, and `status` keys.
4. **No Authentications:** Do not generate splash screens, signup modules, or user permission profiles. The app opens immediately to the live WeatherWatch Operations Dashboard.
5. **Map State Change:** Ensure that when step 4 (`/executor`) returns, the map visualization container shifts its layout configuration automatically (e.g., updates polyline path colors from dark red to flashing green corridors) to show that a diversion has successfully taken place.
