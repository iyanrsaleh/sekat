import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Gnumix/html/table.html
// Styles from D:/templates/theme/Gnumix/components/table.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Table = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Table</Text>
        <Text style={styles.subheading}>
          Active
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
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: 13,
    paddingVertical: 8,
    paddingHorizontal: 12,
    textAlign: "left",
    fontWeight: "500",
    borderBottom: "1px solid var(--border-color)",
    color: "#5e5c64",
  },
  nxTable: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: 13,
    paddingVertical: 8,
    paddingHorizontal: 12,
    textAlign: "left",
    fontWeight: "500",
    borderBottom: "1px solid var(--border-color)",
    color: "#5e5c64",
  },
  list: {
    padding: 0,
    margin: 0,
    fontSize: 14,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  selected: {
    backgroundColor: "rgba(0,0,0,0.1)",
    fontWeight: "500",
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

export default Table;
