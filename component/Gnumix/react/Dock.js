import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Gnumix/html/dock.html
// Styles from D:/templates/theme/Gnumix/components/dock.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Dock = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Dock</Text>
        <Text style={styles.subheading}>
          📁 🔍 🔧 ⚙
        </Text>
        {route?.params && (
          <Text>
            <JsonView
              data={route.params}
              maxHeight={420}
              dark={false}
              collapsible
            />
          </Text>
        )}
      </View>
    </View>
  );
};

// Generated from theme CSS (no .css file shipped)
const styles = StyleSheet.create({
  nxDockItem: {
    width: 48,
    height: 48,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 9,
    color: "#fff",
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  contentContainer: {
    padding: 16,
  },
  heading: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
  },
  subheading: {
    fontSize: 14,
    color: "#333",
    marginBottom: 12,
  },
  params: {
    fontSize: 14,
    color: "#666",
  },
});

export default Dock;
