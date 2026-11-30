import React from "react";
import { View, Text, Switch, StyleSheet } from "Sekat";

// From ../theme/Gnumix/html/checkbox.html
// Styles from D:/templates/theme/Gnumix/components/checkbox.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Checkbox = ({
  value = false,
  onValueChange,
  label,
  style,
}) => {
  return (
    <View style={[styles.row, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <Switch value={value} onValueChange={onValueChange} />
    </View>
  );
};

// Generated from theme CSS (no .css file shipped)
const styles = StyleSheet.create({
  checkbox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    fontSize: 14,
    WebkitAppearance: "none",
    MozAppearance: "none",
    width: 20,
    height: 20,
    borderWidth: 2,
    borderStyle: "solid",
    borderColor: "var(--border-color)",
    borderRadius: 4,
    backgroundColor: "#ffffff",
    flexShrink: 0,
    position: "relative",
  },
  switch: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    fontSize: 14,
    WebkitAppearance: "none",
    MozAppearance: "none",
    width: 44,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#cdccca",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#c0bfbd",
    flexShrink: 0,
    position: "relative",
  },
  radio: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    fontSize: 14,
    WebkitAppearance: "none",
    MozAppearance: "none",
    width: 20,
    height: 20,
    borderWidth: 2,
    borderStyle: "solid",
    borderColor: "var(--border-color)",
    borderRadius: "50%",
    backgroundColor: "#ffffff",
    flexShrink: 0,
    position: "relative",
  },
  formCheckbox: {
    marginVertical: 4,
    marginHorizontal: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    fontSize: 14,
    WebkitAppearance: "none",
    MozAppearance: "none",
    width: 18,
    height: 18,
    flexShrink: 0,
    margin: 0,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#c0bfbd",
    backgroundColor: "#ffffff",
    position: "relative",
    borderRadius: "50%",
  },
  nxSwitchGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: "12px 20px",
  },
  nxSwitchItem: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    fontSize: 14,
    position: "absolute",
    opacity: 0,
    width: 0,
    height: 0,
  },
  nxSwitch: {
    width: 44,
    height: 24,
    flexShrink: 0,
    borderRadius: 12,
    backgroundColor: "#cdccca",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#c0bfbd",
    position: "relative",
  },
  nxSwitchText: {
    fontSize: 14,
  },
  "nxSwitch-Sm": {
    width: 30,
    height: 16,
    borderRadius: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  label: {
    fontSize: 14,
    color: "#333",
    marginRight: 12,
  },
});

export default Checkbox;
