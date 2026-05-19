import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

export default function AgentTraceTerminal({ traceLog }) {
  return (
    <View style={styles.terminalContainer}>
      <View style={styles.header}>
        <Text style={styles.headerText}>WEATHERWATCH OS // TRACE CONSOLE</Text>
      </View>
      <ScrollView style={styles.scrollArea}>
        {traceLog.length === 0 ? (
          <Text style={styles.logText}>{'>'} SYSTEM IDLE. WAITING FOR INGESTION...</Text>
        ) : (
          traceLog.map((log, index) => (
            <View key={index} style={styles.logRow}>
              <Text style={styles.agentText}>[{log.agent.toUpperCase()}]</Text>
              <Text style={styles.thoughtText}>{'>'} {log.internal_thought}</Text>
              <Text style={[styles.statusText, log.status.includes('FALSE') ? styles.statusWarning : styles.statusSuccess]}>
                STATUS: {log.status}
              </Text>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  terminalContainer: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    margin: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333',
    overflow: 'hidden',
  },
  header: {
    backgroundColor: '#1a1a1a',
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  headerText: {
    color: '#00ffcc',
    fontFamily: 'monospace',
    fontSize: 12,
    fontWeight: 'bold',
  },
  scrollArea: {
    padding: 10,
  },
  logRow: {
    marginBottom: 15,
  },
  logText: {
    color: '#00ff00',
    fontFamily: 'monospace',
    fontSize: 12,
  },
  agentText: {
    color: '#ffcc00',
    fontFamily: 'monospace',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  thoughtText: {
    color: '#bbbbbb',
    fontFamily: 'monospace',
    fontSize: 12,
    marginBottom: 2,
    paddingLeft: 10,
  },
  statusText: {
    fontFamily: 'monospace',
    fontSize: 12,
    fontWeight: 'bold',
    paddingLeft: 10,
  },
  statusSuccess: {
    color: '#00ff00',
  },
  statusWarning: {
    color: '#ff4444',
  },
});
