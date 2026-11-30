import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Face/html/top-bar.html
// Styles from D:/templates/theme/Face/components/top-bar.css → StyleSheet.create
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
    height: 40,
    backgroundColor: "#ffffff",
    borderBottom: "1px solid var(--neutral-stroke-1, #dadde1)",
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
    color: "#050505",
    fontSize: 15,
    fontWeight: "600",
  },
  active: {
    backgroundColor: "rgba(24, 119, 242, 0.1)",
    color: "#1877F2",
    borderBottomColor: "#1877F2",
    fontWeight: "700",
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
    borderRadius: "50%",
    borderWidth: 0,
    backgroundColor: "transparent",
    color: "#65676b",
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
    backgroundColor: "#fa3e3e",
  },
  minimize: {
    backgroundColor: "#f7b928",
  },
  maximize: {
    backgroundColor: "#42b72a",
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
    color: "#65676b",
    fontSize: 15,
    fontWeight: "600",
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
