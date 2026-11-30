import React from "react";
import { View, Spinner, Text, StyleSheet } from "Sekat";

// From ../theme/Git/html/progress.html
// Styles from D:/templates/theme/Git/components/progress.css → StyleSheet.create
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
    height: 8,
    backgroundColor: "#eaeef2",
    borderRadius: 9999,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#0969da",
    borderRadius: 9999,
    width: "30%",
    animation: "progress-indeterminate 1.5s ease infinite",
  },
  progressSm: {
    height: 4,
  },
  progressLg: {
    height: 12,
  },
  progressBarSuccess: {
    backgroundColor: "#1a7f37",
  },
  progressBarWarning: {
    backgroundColor: "#9a6700",
  },
  progressBarError: {
    backgroundColor: "#cf222e",
  },
  progressGroup: {
    flexDirection: "column",
    gap: 6,
  },
  progressLabel: {
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 12,
    color: "#656d76",
  },
  spinner: {
    width: 24,
    height: 24,
    borderWidth: 3,
    borderStyle: "solid",
    borderColor: "#eaeef2",
    borderTopColor: "#0969da",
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
    borderTopColor: "#1a7f37",
  },
  spinnerWarning: {
    borderTopColor: "#9a6700",
  },
  spinnerError: {
    borderTopColor: "#cf222e",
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
    stroke: "#eaeef2",
    strokeWidth: "4",
  },
  fill: {
    fill: "none",
    stroke: "#0969da",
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
    color: "#1f2328",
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
