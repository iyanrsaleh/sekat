import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Gnumix/html/sourceControl.html
// Styles from D:/templates/theme/Gnumix/components/sourceControl.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const SourceControl = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Source Control</Text>
        <Text style={styles.subheading}>
          Commit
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
  nxScmApp: {
    flexDirection: "row",
    height: "100%",
    overflow: "hidden",
  },
  nxScmSidebar: {
    width: 260,
    minWidth: 200,
    maxWidth: 420,
    flexShrink: 0,
    overflowY: "auto",
    borderRight: "1px solid var(--border-color)",
  },
  nxScmContent: {
    flex: "1",
    overflowY: "auto",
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

export default SourceControl;
