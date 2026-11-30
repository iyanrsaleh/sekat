import React from "react";
import { View, Input as NxInput, StyleSheet } from "Sekat";

// From ../theme/Macbook/html/input.html
// Styles from D:/templates/theme/Macbook/components/input.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Input = ({
  value,
  onChangeText,
  placeholder = "",
  label,
  secureTextEntry = false,
  style,
  ...props
}) => {
  return (
    <View style={[styles.container, style]}>
      <NxInput
        label={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        password={secureTextEntry}
        {...props}
      />
    </View>
  );
};

// Generated from theme CSS (no .css file shipped)
const styles = StyleSheet.create({
  entry: {
    minHeight: 60,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#e0e0e0",
    borderRadius: 8,
    backgroundColor: "#f5f5f5",
    color: "#a0a0a0",
    fontSize: 13,
    width: "100%",
    fontWeight: "400",
    lineHeight: 1.5,
  },
  nxEntry: {
    minHeight: 60,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#e0e0e0",
    borderRadius: 8,
    backgroundColor: "#f5f5f5",
    color: "#a0a0a0",
    fontSize: 13,
    width: "100%",
    fontWeight: "400",
    lineHeight: 1.5,
  },
  error: {
    borderColor: "#FF3B30",
  },
  warning: {
    borderColor: "#FF9500",
  },
  monospace: {
    fontSize: 13,
  },
  code: {
    fontSize: 13,
  },
  sm: {
    minHeight: 24,
    paddingVertical: 2,
    paddingHorizontal: 8,
    fontSize: 12,
  },
  lg: {
    minHeight: 40,
    paddingVertical: 8,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  formControl: {
    borderWidth: 0,
    padding: 0,
    backgroundColor: "transparent",
  },
  nexaEditorFormatSelect: {
    height: 28,
    paddingTop: 0,
    paddingRight: 24,
    paddingBottom: 0,
    paddingLeft: 8,
    marginVertical: 0,
    marginHorizontal: 2,
    fontSize: 13,
    lineHeight: 1,
    color: "#242424",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#d2d2d7)",
    borderRadius: 8,
    backgroundColor: "#ffffff",
    WebkitAppearance: "none",
    MozAppearance: "none",
    backgroundImage: "url(\"data:image/svg+xml",
    charset=utf-8,%3csvg xmlns='http: "//www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath fill='%23616161' d='M0 0l5 6 5-6z'/%3E%3C/svg%3E\")",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "right 8px center",
  },
  formLabelIcon: {
    color: "#616161",
    marginRight: 4,
    lineHeight: 1,
    flex: "0 0 auto",
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    transform: "translateY(2px)",
  },
  btn: {
    color: "#616161",
  },
  formGroupHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "nowrap",
    minWidth: 0,
  },
  container: {
    width: "100%",
  },
});

export default Input;
