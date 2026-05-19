import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';

export default function MapVisualization({ state }) {
  // Center roughly on Islamabad
  const initialRegion = {
    latitude: 33.6844,
    longitude: 73.0479,
    latitudeDelta: 0.1,
    longitudeDelta: 0.1,
  };

  // Determine visualization state based on pipeline completion
  const isSimulationComplete = state.pipeline_stage === 'COMPLETE';
  const hasExtractedLocations = state.extracted_locations?.length > 0;

  // Mock path for civilian traffic
  const civilianPath = [
    { latitude: 33.685, longitude: 73.045 },
    { latitude: 33.690, longitude: 73.050 },
    { latitude: 33.695, longitude: 73.040 },
  ];

  // Mock path for emergency detour
  const emergencyPath = [
    { latitude: 33.685, longitude: 73.045 },
    { latitude: 33.680, longitude: 73.055 },
    { latitude: 33.695, longitude: 73.040 },
  ];

  return (
    <View style={styles.container}>
      {/* If you want to use Google Maps on Android/iOS, you would need an API key configured.
          For the hackathon, standard maps without PROVIDER_GOOGLE is safer unless key is ready. */}
      <MapView 
        style={styles.map} 
        initialRegion={initialRegion}
        // provider={PROVIDER_GOOGLE} 
      >
        {/* Render Extracted Incident Locations */}
        {hasExtractedLocations && state.extracted_locations.map((loc, index) => (
          <Marker
            key={`incident-${index}`}
            coordinate={{ latitude: 33.6844, longitude: 73.0479 }} // Mocked to center for demo
            title={`Incident: ${loc}`}
            pinColor="red"
          />
        ))}

        {/* Render Paths based on state */}
        {state.pipeline_stage !== 'SCOUT' && state.pipeline_stage !== 'ANALYST' && (
          <Polyline
            coordinates={isSimulationComplete ? emergencyPath : civilianPath}
            strokeColor={isSimulationComplete ? "#00ffcc" : "#ff4444"} // Flashing green if complete, dark red otherwise
            strokeWidth={4}
            lineDashPattern={isSimulationComplete ? [5, 5] : null}
          />
        )}
      </MapView>

      {/* Overlay status indicator */}
      {isSimulationComplete && (
        <View style={styles.overlay}>
          <Text style={styles.overlayText}>
            DIVERSION ACTIVE: -{state.before_vs_after_metrics?.congestion_drop_percent || 0}% Congestion
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#333',
    margin: 10,
    borderRadius: 8,
    overflow: 'hidden',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    backgroundColor: 'rgba(0, 255, 204, 0.8)',
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
  },
  overlayText: {
    color: '#000',
    fontWeight: 'bold',
    fontFamily: 'monospace',
  }
});
