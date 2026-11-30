import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Macbook/html/dock.html
// Styles from D:/templates/theme/Macbook/components/dock.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Dock = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Dock</Text>
        <Text style={styles.subheading}>
          Workspace 📁Explorer 🔍Search 🔀Source Control3 🐛Debug Panels 📦Extensions ⚙Settings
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
  nxDock: {
    flexDirection: "column",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--nx-stroke-card)",
    overflow: "hidden",
  },
  nxDockItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 0,
    backgroundColor: "transparent",
    fontSize: 13,
    fontWeight: "400",
    gap: 10,
    width: "100%",
    textAlign: "left",
  },
  active: {
    fontWeight: "500",
  },
  nxDockItemIcon: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: 16,
    height: 16,
    flexShrink: 0,
  },
  nxDockItemText: {
    flex: "1",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  nxDockItemBadge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 16,
    height: 16,
    paddingVertical: 0,
    paddingHorizontal: 4,
    color: "#ffffff",
    fontSize: 10,
    fontWeight: "600",
  },
  nxDockDivider: {
    height: 1,
    marginVertical: 4,
    marginHorizontal: 8,
  },
  nxDockGroup: {
    flexDirection: "column",
    gap: 1,
    padding: 4,
  },
  nxDockGroupLabel: {
    paddingTop: 6,
    paddingHorizontal: 12,
    paddingBottom: 2,
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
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

export default Dock;
