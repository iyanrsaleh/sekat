import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Gnumix/html/select.html
// Styles from D:/templates/theme/Gnumix/components/select.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Select = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Select</Text>
        <Text style={styles.subheading}>
          Select an option... Option 1 Option 2 Option 3
        </Text>
        {route?.params && (
          <Text>
            <JsonView
              data={route.params}
              maxHeight={420}
              dark={false}
              collapsible
            />
          </Text>
        )}
      </View>
    </View>
  );
};

// Generated from theme CSS (no .css file shipped)
const styles = StyleSheet.create({
  select: {
    minHeight: 80,
    paddingTop: 4,
    paddingRight: 28,
    paddingBottom: 4,
    paddingLeft: 8,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--border-color)",
    backgroundColor: "#ffffff",
    backgroundSize: "12px, 100%",
    fontSize: 14,
    WebkitAppearance: "none",
    MozAppearance: "none",
    width: "100%",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 3,
  },
  nxSelect: {
    minHeight: 80,
    paddingTop: 4,
    paddingRight: 28,
    paddingBottom: 4,
    paddingLeft: 8,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--border-color)",
    backgroundColor: "#ffffff",
    backgroundSize: "12px, 100%",
    fontSize: 14,
    WebkitAppearance: "none",
    MozAppearance: "none",
    width: "100%",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 3,
  },
  sm: {
    minHeight: 24,
    paddingTop: 2,
    paddingRight: 24,
    paddingBottom: 2,
    paddingLeft: 6,
    fontSize: 12,
    backgroundSize: "10px, 100%",
  },
  lg: {
    minHeight: 40,
    paddingTop: 6,
    paddingRight: 32,
    paddingBottom: 6,
    paddingLeft: 12,
    fontSize: 16,
    backgroundSize: "14px, 100%",
  },
  "select2Selection-Single": {
    height: 32,
    flexDirection: "row",
    alignItems: "center",
    padding: 0,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--focus-outlineColor, var(--color-accent-fg, #0969da))",
    borderRadius: 6,
    transitionProperty: "color, background-color, box-shadow, border-color",
    position: "relative",
    borderTopRightRadius: "0",
    borderBottomRightRadius: "0",
    borderRight: "0",
  },
  "select2Selection-Multiple": {
    minHeight: 32,
    paddingVertical: 2,
    paddingHorizontal: 4,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--focus-outlineColor, var(--color-accent-fg, #0969da))",
    borderRadius: 6,
    transitionProperty: "color, background-color, box-shadow, border-color",
  },
  select2Selection__rendered: {
    flex: "1 1 auto",
    minWidth: 0,
    paddingTop: 0,
    paddingRight: 28,
    paddingBottom: 0,
    paddingLeft: 12,
    fontSize: 14,
    lineHeight: "normal",
    color: "var(--color-fg-default, #1d1d1d)",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 4,
    padding: 0,
    margin: 0,
  },
  select2Selection__placeholder: {
    color: "var(--color-fg-muted, #6b6b6b)",
    margin: 0,
    float: "none",
  },
  select2Selection__arrow: {
    height: "100%",
    top: 0,
    right: 1,
    width: 28,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  select2Selection__clear: {
    position: "absolute",
    top: 0,
    bottom: 0,
    right: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: 18,
    margin: 0,
    padding: 0,
    fontSize: 16,
    lineHeight: 1,
    color: "var(--color-fg-muted, #6b6b6b)",
    order: "99",
    float: "none",
    paddingVertical: 0,
    paddingHorizontal: 4,
    alignSelf: "center",
  },
  select2Selection__choice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    float: "none",
    margin: 0,
    paddingVertical: 2,
    paddingHorizontal: 8,
    fontSize: 13,
    lineHeight: 18,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#dcdcdc))",
    borderRadius: 12,
    backgroundColor: "rgba(0, 0, 0, 0.06)",
    color: "var(--color-fg-default, #1d1d1d)",
  },
  select2Selection__choice__remove: {
    order: "2",
    margin: 0,
    fontSize: 14,
    lineHeight: 1,
    color: "var(--color-fg-muted, #6b6b6b)",
  },
  "select2Search-Inline": {
    float: "none",
    flex: "1 1 60px",
    minWidth: 60,
    flexDirection: "row",
    alignItems: "center",
  },
  select2Search__field: {
    margin: 0,
    paddingVertical: 5,
    paddingHorizontal: 8,
    width: "100% !important",
    height: 24,
    fontSize: 14,
    lineHeight: 20,
    color: "var(--color-fg-default, #1d1d1d)",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#dcdcdc))",
    borderRadius: 4,
  },
  select2Dropdown: {
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#dcdcdc))",
    borderRadius: 6,
  },
  select2Results__options: {
    width: 6,
    height: 6,
    backgroundColor: "#888",
    borderRadius: 6,
  },
  select2Results__option: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    fontSize: 14,
    color: "var(--color-fg-default, #1d1d1d)",
  },
  "select2Results__option-Highlighted": {
    color: "#fff",
    backgroundColor: "rgba(0, 0, 0, 0.06)",
  },
  select2Container: {
    flexDirection: "row",
    alignItems: "stretch",
    width: "100%",
    flex: "1 1 0",
    minWidth: 0,
    borderTopRightRadius: "0",
    borderBottomRightRadius: "0",
  },
  "select2Container-Default": {
    borderTopRightRadius: "0",
    borderBottomRightRadius: "0",
  },
  inputGroupButton: {
    flexDirection: "row",
    marginLeft: -1,
    flex: "0 0 auto",
    minWidth: 0,
  },
  btn: {
    borderRadius: "0 6px 6px 0",
    borderLeft: "1px solid var(--control-borderColor-rest, var(--color-border-default, #dcdcdc))",
    alignSelf: "stretch",
    width: 34,
    minWidth: 34,
    padding: 0,
    fontSize: 18,
  },
  formSelect: {
    WebkitAppearance: "none",
    MozAppearance: "none",
    backgroundImage: "none",
    paddingRight: 12,
    flex: "1 1 0",
    minWidth: 0,
    borderTopRightRadius: "0",
    borderBottomRightRadius: "0",
    borderRight: "0",
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  contentContainer: {
    padding: 16,
  },
  heading: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
  },
  subheading: {
    fontSize: 14,
    color: "#333",
    marginBottom: 12,
  },
  params: {
    fontSize: 14,
    color: "#666",
  },
});

export default Select;
