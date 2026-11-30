import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Fluen/html/dialog.html
// Styles from D:/templates/theme/Fluen/components/dialog.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Dialog = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Dialog</Text>
        <Text style={styles.subheading}>
          Hover me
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
  dialogOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 5000,
  },
  dialog: {
    backgroundColor: "#ffffff",
    color: "#242424",
    borderRadius: 8,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#e0e0e0)",
    minWidth: 360,
    maxWidth: 500,
    padding: 24,
  },
  container: {
    backgroundColor: "#f0f0f0",
    color: "#242424",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#e0e0e0)",
    borderRadius: 9999,
    padding: 16,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    minWidth: 280,
    maxWidth: 400,
    width: "100%",
    height: 4,
    overflow: "hidden",
  },
  title: {
    fontWeight: "600",
    marginBottom: 4,
  },
  message: {
    fontSize: 13,
    color: "#616161",
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#0f5eba",
    borderRadius: 9999,
  },
  spinner: {
    width: 24,
    height: 24,
    borderWidth: 3,
    borderStyle: "solid",
    borderColor: "#f0f0f0)",
    borderTopColor: "#0f5eba",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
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

export default Dialog;
