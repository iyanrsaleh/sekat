import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Gnumix/html/dialog.html
// Styles from D:/templates/theme/Gnumix/components/dialog.css → StyleSheet.create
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
    backgroundColor: "rgba(0,0,0,0.4)",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 5000,
  },
  dialog: {
    borderRadius: 8,
    minWidth: 360,
    maxWidth: 500,
  },
  container: {
    backgroundColor: "rgba(0,0,0,0.8)",
    color: "#fff",
    padding: 15,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    minWidth: 280,
    maxWidth: 400,
    width: "100%",
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  title: {
    fontWeight: "500",
    marginBottom: 4,
  },
  message: {
    fontSize: 13,
    opacity: 0.8,
  },
  progressBar: {
    height: "100%",
    borderRadius: 3,
  },
  spinner: {
    width: 24,
    height: 24,
    borderWidth: 4,
    borderStyle: "solid",
    borderColor: "rgba(0,0,0,0.1)",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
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
