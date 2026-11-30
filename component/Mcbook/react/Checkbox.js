import React from "react";
import { View, Text, Switch, StyleSheet } from "Sekat";

// From ../theme/Macbook/html/checkbox.html
// Styles from D:/templates/theme/Macbook/components/checkbox.css → StyleSheet.create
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
    fontSize: 13,
    color: "#1d1d1f",
    WebkitAppearance: "none",
    width: 18,
    height: 18,
    borderWidth: 1.5,
    borderStyle: "solid",
    borderColor: "#0f5eba",
    borderRadius: 4,
    backgroundColor: "#0f5eba",
    position: "relative",
    flexShrink: 0,
  },
  switch: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    fontSize: 13,
    color: "#1d1d1f",
    WebkitAppearance: "none",
    width: 42,
    height: 24,
    borderWidth: 0,
    borderRadius: 12,
    backgroundColor: "#34C759",
    position: "relative",
    flexShrink: 0,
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
