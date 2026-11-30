import React from "react";
import { View, Spinner, Text, StyleSheet } from "Sekat";

// From ../theme/Gnumix/html/progress.html
// Styles from D:/templates/theme/Gnumix/components/progress.css → StyleSheet.create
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
    backgroundColor: "#deddda",
    borderRadius: 9999,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#3584e4",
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
    backgroundColor: "#33d17a",
  },
  progressBarWarning: {
    backgroundColor: "#f6d32d",
  },
  progressBarError: {
    backgroundColor: "#e01b24",
  },
  progressGroup: {
    flexDirection: "column",
    gap: 6,
  },
  progressLabel: {
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 12,
    color: "#5e5c64",
  },
  spinner: {
    width: 24,
    height: 24,
    borderWidth: 3,
    borderStyle: "solid",
    borderColor: "#deddda",
    borderTopColor: "#3584e4",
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
    borderTopColor: "#33d17a",
  },
  spinnerWarning: {
    borderTopColor: "#f6d32d",
  },
  spinnerError: {
    borderTopColor: "#e01b24",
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
    stroke: "#deddda",
    strokeWidth: "4",
  },
  fill: {
    fill: "none",
    stroke: "#3584e4",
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
    color: "#241f31",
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
