import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, SafeAreaView, ActivityIndicator } from 'react-native';
import axios from 'axios';
import AgentTraceTerminal from './components/AgentTraceTerminal';
import MapVisualization from './components/MapVisualization';

const API_BASE_URL = 'http://10.0.2.2:8000/api/v1/agent'; // 10.0.2.2 is Android emulator localhost

export default function App() {
  const [inputText, setInputText] = useState('pani gaariyon ke uper se guzar raha hai G-10 double road par');
  const [isProcessing, setIsProcessing] = useState(false);
  const [traceLog, setTraceLog] = useState([]);
  const [pipelineState, setPipelineState] = useState({
    pipeline_stage: 'SCOUT',
    confidence_score: 1.0,
    raw_input: '',
  });

  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  const runPipeline = async () => {
    setIsProcessing(true);
    setTraceLog([]);
    
    // Initial state setup
    let currentState = {
      pipeline_stage: 'SCOUT',
      confidence_score: 1.0,
      raw_input: inputText,
      english_translation: "",
      extracted_locations: [],
      assigned_resources: [],
      tactical_plan: "",
      mutated_state_applied: false,
      before_vs_after_metrics: {}
    };

    setPipelineState(currentState);

    try {
      // 1. SIGNAL SCOUT
      let response = await axios.post(`${API_BASE_URL}/scout`, currentState);
      currentState = response.data.state;
      setPipelineState(currentState);
      setTraceLog(prev => [...prev, ...response.data.execution_trace]);
      await sleep(1500); // Artificial delay for sequential UX effect

      if (currentState.pipeline_stage.includes('COMPLETE')) {
        setIsProcessing(false);
        return;
      }

      // 2. CRISIS ANALYST
      response = await axios.post(`${API_BASE_URL}/analyst`, currentState);
      currentState = response.data.state;
      setPipelineState(currentState);
      setTraceLog(prev => [...prev, ...response.data.execution_trace]);
      await sleep(1500);

      if (currentState.pipeline_stage.includes('COMPLETE')) {
        setIsProcessing(false);
        return;
      }

      // 3. RESPONSE COORDINATOR
      response = await axios.post(`${API_BASE_URL}/coordinator`, currentState);
      currentState = response.data.state;
      setPipelineState(currentState);
      setTraceLog(prev => [...prev, ...response.data.execution_trace]);
      await sleep(1500);

      if (currentState.pipeline_stage.includes('COMPLETE')) {
        setIsProcessing(false);
        return;
      }

      // 4. SIMULATION EXECUTOR
      response = await axios.post(`${API_BASE_URL}/executor`, currentState);
      currentState = response.data.state;
      setPipelineState(currentState);
      setTraceLog(prev => [...prev, ...response.data.execution_trace]);
      
    } catch (error) {
      console.error("Pipeline Error:", error);
      setTraceLog(prev => [...prev, {
        agent: 'SYSTEM',
        internal_thought: `Error communicating with API: ${error.message}. Is the backend running?`,
        status: 'ERROR'
      }]);
    }

    setIsProcessing(false);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.appTitle}>WEATHERWATCH OS</Text>

        <View style={styles.inputSection}>
          <TextInput
            style={styles.input}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Enter citizen report in Roman Urdu..."
            placeholderTextColor="#666"
            editable={!isProcessing}
          />
          <TouchableOpacity 
            style={[styles.button, isProcessing && styles.buttonDisabled]} 
            onPress={runPipeline}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <ActivityIndicator color="#000" size="small" />
            ) : (
              <Text style={styles.buttonText}>INGEST SIGNAL</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.dashboardGrid}>
          {/* Top Half: Map Visualization */}
          <View style={styles.mapPanel}>
            <MapVisualization state={pipelineState} />
          </View>

          {/* Bottom Half: Hacker Trace Terminal */}
          <View style={styles.terminalPanel}>
            <AgentTraceTerminal traceLog={traceLog} />
          </View>
        </View>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000',
  },
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: '#000', // Hacker dark theme
  },
  appTitle: {
    color: '#00ffcc',
    fontSize: 20,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    textAlign: 'center',
    marginBottom: 10,
    letterSpacing: 2,
  },
  inputSection: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  input: {
    flex: 1,
    backgroundColor: '#111',
    color: '#fff',
    borderWidth: 1,
    borderColor: '#333',
    padding: 10,
    borderRadius: 4,
    fontFamily: 'monospace',
    marginRight: 10,
  },
  button: {
    backgroundColor: '#00ffcc',
    padding: 15,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#005544',
  },
  buttonText: {
    color: '#000',
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  dashboardGrid: {
    flex: 1,
    flexDirection: 'column',
  },
  mapPanel: {
    flex: 1,
    marginBottom: 10,
  },
  terminalPanel: {
    flex: 1,
  }
});
