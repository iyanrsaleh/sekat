import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Macbook/html/tooltip.html
// Styles from D:/templates/theme/Macbook/components/tooltip.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Tooltip = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Tooltip</Text>
        <Text style={styles.subheading}>
          Top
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
  nxTooltip: {
    position: "fixed",
    zIndex: 99999,
    paddingVertical: 5,
    paddingHorizontal: 10,
    backgroundColor: "rgba(30,30,30,0.9)",
    color: "#fff",
    fontSize: 12,
    lineHeight: 1.4,
    borderRadius: 8,
    WebkitBackdropFilter: "blur(8px)",
    opacity: 0,
  },
  nxTooltipVisible: {
    opacity: 1,
  },
  nxTooltipArrow: {
    position: "fixed",
    zIndex: 99999,
    width: 0,
    height: 0,
    borderWidth: 5,
    borderStyle: "solid",
    borderColor: "transparent",
    opacity: 0,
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

export default Tooltip;
