import React from "react";
import { View, Spinner, Text, StyleSheet } from "Sekat";

// From ../theme/Macbook/html/progress.html
// Styles from D:/templates/theme/Macbook/components/progress.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Progress = ({ label = "Loading...", style }) => {
  return (
    <View style={[styles.row, style]}>
      <Spinner />
      {label ? <Text style={styles.label}>{label}</Text> : null}
    </View>
  );
};

// Generated from theme CSS (no .css file shipped)
const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    width: "100%",
    height: 4,
    backgroundColor: "#e8e8ed",
    borderRadius: 9999,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#007AFF",
    borderRadius: 9999,
    width: "30%",
    animation: "progress-indeterminate 1.2s ease infinite",
  },
  progressSm: {
    height: 2,
  },
  progressLg: {
    height: 8,
  },
  progressBarSuccess: {
    backgroundColor: "#34C759",
  },
  progressBarWarning: {
    backgroundColor: "#FF9500",
  },
  progressBarError: {
    backgroundColor: "#FF3B30",
  },
  progressGroup: {
    flexDirection: "column",
    gap: 6,
  },
  progressLabel: {
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 11,
    color: "#6e6e73",
  },
  spinner: {
    width: 24,
    height: 24,
    borderWidth: 3,
    borderStyle: "solid",
    borderColor: "#e8e8ed",
    borderTopColor: "#007AFF",
    borderRadius: "50%",
    animation: "spin 0.75s linear infinite",
  },
  spinnerSm: {
    width: 16,
    height: 16,
    borderWidth: 2,
  },
  spinnerLg: {
    width: 32,
    height: 32,
    borderWidth: 4,
  },
  spinnerSuccess: {
    borderTopColor: "#34C759",
  },
  spinnerWarning: {
    borderTopColor: "#FF9500",
  },
  spinnerError: {
    borderTopColor: "#FF3B30",
  },
  circularProgress: {
    position: "relative",
    flexDirection: "row",
    width: 48,
    height: 48,
    transform: "rotate(-90deg)",
  },
  track: {
    fill: "none",
    stroke: "#e8e8ed",
    strokeWidth: "4",
  },
  fill: {
    fill: "none",
    stroke: "#007AFF",
    strokeWidth: "4",
    strokeLinecap: "round",
  },
  value: {
    position: "absolute",
    inset: "0",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 11,
    fontWeight: "600",
    color: "#1d1d1f",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  label: {
    fontSize: 14,
    color: "#333",
  },
});

export default Progress;
