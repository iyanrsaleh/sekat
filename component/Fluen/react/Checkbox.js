import React from "react";
import { View, Text, Switch, StyleSheet } from "Sekat";

// From ../theme/Fluen/html/checkbox.html
// Styles from D:/templates/theme/Fluen/components/checkbox.css → StyleSheet.create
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
    color: "#242424",
    WebkitAppearance: "none",
    width: 20,
    height: 20,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#0f5eba",
    borderRadius: 3,
    backgroundColor: "#0f5eba",
    position: "relative",
    flexShrink: 0,
  },
  switch: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    fontSize: 14,
    color: "#242424",
    WebkitAppearance: "none",
    width: 40,
    height: 20,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#0f5eba",
    borderRadius: 12,
    backgroundColor: "#0f5eba",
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
