import React from "react";
import { View, Spinner, Text, StyleSheet } from "Sekat";

// From ../theme/Fluen/html/progress.html
// Styles from D:/templates/theme/Fluen/components/progress.css → StyleSheet.create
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
    backgroundColor: "#f0f0f0",
    borderRadius: 9999,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#0f5eba",
    borderRadius: 9999,
    width: "30%",
    animation: "progress-indeterminate 1.5s var(--curve-easy, cubic-bezier(0.33, 0, 0.67, 1)) infinite",
  },
  progressSm: {
    height: 2,
  },
  progressLg: {
    height: 8,
  },
  progressBarSuccess: {
    backgroundColor: "#0f7b0f",
  },
  progressBarWarning: {
    backgroundColor: "#9d5d00",
  },
  progressBarError: {
    backgroundColor: "#c42b1c",
  },
  progressGroup: {
    flexDirection: "column",
    gap: 6,
  },
  progressLabel: {
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 12,
    color: "#616161",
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
    borderTopColor: "#0f7b0f",
  },
  spinnerWarning: {
    borderTopColor: "#9d5d00",
  },
  spinnerError: {
    borderTopColor: "#c42b1c",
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
    stroke: "#f0f0f0",
    strokeWidth: "4",
  },
  fill: {
    fill: "none",
    stroke: "#0f5eba",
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
    color: "#242424",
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
