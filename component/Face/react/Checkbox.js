import React from "react";
import { View, Text, Switch, StyleSheet } from "Sekat";

// From ../theme/Face/html/checkbox.html
// Styles from D:/templates/theme/Face/components/checkbox.css → StyleSheet.create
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
    fontSize: 15,
    color: "#050505",
    WebkitAppearance: "none",
    width: 20,
    height: 20,
    borderWidth: 2,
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
    fontSize: 15,
    color: "#050505",
    WebkitAppearance: "none",
    width: 44,
    height: 24,
    borderWidth: 0,
    borderRadius: 12,
    backgroundColor: "#1877F2",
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
