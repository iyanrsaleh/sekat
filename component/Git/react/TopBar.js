import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Git/html/top-bar.html
// Styles from D:/templates/theme/Git/components/top-bar.css → StyleSheet.create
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
    height: 48,
    backgroundColor: "#24292f",
    borderBottom: "1px solid var(--neutral-stroke-1, #d0d7de)",
    paddingVertical: 0,
    paddingHorizontal: 16,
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
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "500",
  },
  active: {
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    color: "#ffffff",
    borderBottomColor: "#ffffff",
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
    width: 32,
    height: 32,
    borderRadius: 6,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: "#ffffff",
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
    backgroundColor: "#cf222e",
  },
  minimize: {
    backgroundColor: "#bf8700",
  },
  maximize: {
    backgroundColor: "#1a7f37",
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
    color: "rgba(255, 255, 255, 0.7)",
    fontSize: 14,
    fontWeight: "500",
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
