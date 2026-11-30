import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Macbook/html/badge.html
// Styles from D:/templates/theme/Macbook/components/badge.css → StyleSheet.create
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
    borderRadius: 9999,
    fontSize: 12,
    fontWeight: "400",
    lineHeight: 1.33,
    backgroundColor: "#f5f5f5",
    color: "#242424",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#e0e0e0)",
  },
  orange: {
    backgroundColor: "#0f5eba",
    color: "#0f5eba",
    borderColor: "#0f5eba",
  },
  success: {
    backgroundColor: "#0f7b0f",
    color: "#0f7b0f",
    borderColor: "#0f7b0f",
  },
  warning: {
    backgroundColor: "#9d5d00",
    color: "#9d5d00",
    borderColor: "#9d5d00",
  },
  error: {
    backgroundColor: "#c42b1c",
    color: "#c42b1c",
    borderColor: "#c42b1c",
  },
  info: {
    backgroundColor: "#0078d4",
    color: "#0078d4",
    borderColor: "#0078d4",
  },
  sm: {
    paddingVertical: 1,
    paddingHorizontal: 6,
    fontSize: 10,
  },
  lg: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  outline: {
    backgroundColor: "transparent",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: "50%",
    backgroundColor: "#616161",
  },
  counter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 20,
    height: 20,
    paddingVertical: 0,
    paddingHorizontal: 6,
    borderRadius: 9999,
    backgroundColor: "#c42b1c",
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "600",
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
