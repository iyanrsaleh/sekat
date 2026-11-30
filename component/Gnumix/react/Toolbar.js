import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Gnumix/html/toolbar.html
// Styles from D:/templates/theme/Gnumix/components/toolbar.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Toolbar = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Toolbar</Text>
        <Text style={styles.subheading}>
          📁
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
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    padding: 4,
    gap: 1,
    backgroundColor: "rgba(0, 0, 0, 0.10)",
    borderColor: "transparent",
    minHeight: 24,
    paddingVertical: 2,
    paddingHorizontal: 6,
    fontSize: 13,
  },
  spacer: {
    minWidth: 12,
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

export default Toolbar;
