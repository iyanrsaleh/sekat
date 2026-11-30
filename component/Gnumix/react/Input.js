import React from "react";
import { View, Input as NxInput, StyleSheet } from "Sekat";

// From ../theme/Gnumix/html/input.html
// Styles from D:/templates/theme/Gnumix/components/input.css → StyleSheet.create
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
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--border-color)",
    backgroundColor: "#f6f5f4",
    fontSize: 14,
    width: "100%",
    color: "#9a9996",
    fontWeight: "400",
    padding: 8,
    lineHeight: 1.5,
  },
  nxEntry: {
    minHeight: 60,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--border-color)",
    backgroundColor: "#f6f5f4",
    fontSize: 14,
    width: "100%",
    color: "#9a9996",
    fontWeight: "400",
    padding: 8,
    lineHeight: 1.5,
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
    paddingHorizontal: 6,
    fontSize: 12,
  },
  lg: {
    minHeight: 40,
    paddingVertical: 6,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  formControl: {
    borderWidth: 0,
    padding: 0,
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
    color: "var(--color-fg-default, #1d1d1d)",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#dcdcdc))",
    borderRadius: 4,
    WebkitAppearance: "none",
    MozAppearance: "none",
    backgroundImage: "url(\"data:image/svg+xml",
    charset=utf-8,%3csvg xmlns='http: "//www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath fill='%2357606a' d='M0 0l5 6 5-6z'/%3E%3C/svg%3E\")",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "right 8px center",
  },
  formLabelIcon: {
    color: "var(--color-fg-muted, #6b6b6b)",
    marginRight: 4,
    lineHeight: 1,
    flex: "0 0 auto",
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    transform: "translateY(2px)",
  },
  btn: {
    color: "var(--color-fg-muted, #6b6b6b)",
  },
  formGroupHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "nowrap",
    minWidth: 0,
    flex: "0 1 auto",
    overflow: "hidden",
    textOverflow: "ellipsis",
    color: "var(--color-fg-default, #1d1d1d)",
  },
  error: {
    flex: "0 1 auto",
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    lineHeight: 1.4,
    color: "#e01b24",
    fontSize: "11px !important",
    fontWeight: "400",
  },
  errorMessage: {
    lineHeight: 1.4,
    color: "#e01b24",
    fontSize: "11px !important",
    fontWeight: "400",
  },
  inputGroup: {
    flex: "0 0 0",
    width: 0,
  },
  select2Selection: {
    borderColor: "var(--color-border-default)",
  },
  container: {
    width: "100%",
  },
});

export default Input;
