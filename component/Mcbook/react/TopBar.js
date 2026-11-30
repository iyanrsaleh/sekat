import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Macbook/html/top-bar.html
// Styles from D:/templates/theme/Macbook/components/top-bar.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const TopBar = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Top Bar</Text>
        <Text style={styles.subheading}>
          File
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
  nxTopBar: {
    flexDirection: "row",
    alignItems: "center",
    height: 38,
    backgroundColor: "#f5f5f7",
    borderBottom: "1px solid var(--neutral-stroke-2, #d2d2d7)",
    paddingVertical: 0,
    paddingHorizontal: 12,
    gap: 4,
    flexShrink: 0,
  },
  nxTopBarMenu: {
    flexDirection: "row",
    alignItems: "center",
    gap: 0,
    height: "100%",
  },
  nxTopBarMenuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 0,
    paddingHorizontal: 10,
    height: "100%",
    borderWidth: 0,
    backgroundColor: "transparent",
    color: "#1d1d1f",
    fontSize: 13,
  },
  active: {
    backgroundColor: "rgba(0, 122, 255, 0.15)",
    color: "#1d1d1f",
    borderBottomColor: "#007AFF",
    fontWeight: "600",
  },
  nxTopBarCenter: {
    flex: "1",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  nxTopBarRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  nxTopBarBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: "#6e6e73",
  },
  nxWindowControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 0,
    paddingHorizontal: 4,
  },
  nxWindowControl: {
    width: 12,
    height: 12,
    borderRadius: "50%",
    borderWidth: 0,
  },
  close: {
    backgroundColor: "#FF5F57",
  },
  minimize: {
    backgroundColor: "#FEBC2E",
  },
  maximize: {
    backgroundColor: "#28C840",
  },
  nxTopBarTabs: {
    flexDirection: "row",
    alignItems: "center",
    flex: "1",
    height: "100%",
    gap: 0,
    overflowX: "auto",
    overflowY: "hidden",
  },
  nxTopBarTab: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 0,
    paddingHorizontal: 12,
    height: "100%",
    borderWidth: 0,
    borderBottom: "2px solid transparent",
    backgroundColor: "transparent",
    color: "#6e6e73",
    fontSize: 13,
    gap: 6,
    minWidth: 60,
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

export default TopBar;
