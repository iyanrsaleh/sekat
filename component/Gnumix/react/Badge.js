import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Gnumix/html/badge.html
// Styles from D:/templates/theme/Gnumix/components/badge.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Badge = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Badge</Text>
        <Text style={styles.subheading}>
          Default Accent Success Warning Error Info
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
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 2,
    paddingHorizontal: 8,
    fontSize: 11,
    fontWeight: "500",
    borderRadius: 10,
    lineHeight: 1.4,
  },
  orange: {
    color: "#ffffff",
  },
  success: {
    color: "#ffffff",
  },
  warning: {
    color: "#3D3D3D",
  },
  error: {
    color: "#ffffff",
  },
  info: {
    color: "#ffffff",
  },
  sm: {
    paddingVertical: 1,
    paddingHorizontal: 5,
    fontSize: 10,
    borderRadius: 8,
  },
  lg: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    fontSize: 12,
    borderRadius: 12,
  },
  outline: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--border-color)",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: "50%",
    flexShrink: 0,
  },
  counter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 18,
    height: 18,
    paddingVertical: 0,
    paddingHorizontal: 5,
    borderRadius: 9,
    fontSize: 11,
    fontWeight: "700",
    color: "#ffffff",
    lineHeight: 1,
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

export default Badge;
