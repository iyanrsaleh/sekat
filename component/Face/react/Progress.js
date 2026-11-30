import React from "react";
import { View, Spinner, Text, StyleSheet } from "Sekat";

// From ../theme/Face/html/progress.html
// Styles from D:/templates/theme/Face/components/progress.css → StyleSheet.create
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
    backgroundColor: "#e4e6eb",
    borderRadius: 9999,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#1877F2",
    borderRadius: 9999,
    width: "30%",
    animation: "progress-indeterminate 1.5s ease infinite",
  },
  progressSm: {
    height: 2,
  },
  progressLg: {
    height: 8,
  },
  progressBarSuccess: {
    backgroundColor: "#42b72a",
  },
  progressBarWarning: {
    backgroundColor: "#f7b928",
  },
  progressBarError: {
    backgroundColor: "#fa3e3e",
  },
  progressGroup: {
    flexDirection: "column",
    gap: 6,
  },
  progressLabel: {
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 13,
    color: "#65676b",
  },
  spinner: {
    width: 24,
    height: 24,
    borderWidth: 3,
    borderStyle: "solid",
    borderColor: "#e4e6eb",
    borderTopColor: "#1877F2",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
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
    borderTopColor: "#42b72a",
  },
  spinnerWarning: {
    borderTopColor: "#f7b928",
  },
  spinnerError: {
    borderTopColor: "#fa3e3e",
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
    stroke: "#e4e6eb",
    strokeWidth: "4",
  },
  fill: {
    fill: "none",
    stroke: "#1877F2",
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
    color: "#050505",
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
