import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Macbook/html/layout.html
// Styles from D:/templates/theme/Macbook/components/layout.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Layout = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Layout</Text>
        <Text style={styles.subheading}>
          Ini hanya screen contoh sederhana untuk navigasi.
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
  search: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    left: 8,
    top: "50%",
    transform: "translateY(-50%)",
    zIndex: 1,
    -UiconSize: "14px",
    fontSize: 14,
    color: "#5e5c64",
  },
  uicon: {
    position: "absolute",
    left: 8,
    top: "50%",
    transform: "translateY(-50%)",
    zIndex: 1,
    -UiconSize: "14px",
    fontSize: 14,
    color: "#5e5c64",
  },
  searchInput: {
    minHeight: 32,
    width: "100%",
    paddingTop: 4,
    paddingRight: 8,
    paddingBottom: 4,
    paddingLeft: 28,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--border-color)",
    backgroundColor: "#ffffff",
    fontSize: 14,
    color: "#9a9996",
    fontWeight: "400",
    WebkitAppearance: "none",
  },
  nxSearchInput: {
    minHeight: 32,
    width: "100%",
    paddingTop: 4,
    paddingRight: 8,
    paddingBottom: 4,
    paddingLeft: 28,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--border-color)",
    backgroundColor: "#ffffff",
    fontSize: 14,
    color: "#9a9996",
    fontWeight: "400",
    WebkitAppearance: "none",
  },
  statusbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderTop: "1px solid var(--border-color)",
    fontSize: 12,
    color: "#5e5c64",
    minHeight: 24,
  },
  nxApp: {
    flexDirection: "column",
    width: "100%",
    height: "100vh",
    fontSize: 14,
    overflow: "hidden",
  },
  nxActivityBar: {
    flexDirection: "column",
    alignItems: "center",
    width: 48,
    borderRight: "1px solid var(--nx-stroke-divider)",
    paddingVertical: 4,
    paddingHorizontal: 0,
    gap: 2,
    flexShrink: 0,
  },
  nxActivityBarItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: 40,
    height: 40,
    borderWidth: 0,
    backgroundColor: "transparent",
    position: "relative",
  },
  nxPanel: {
    flexDirection: "column",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--nx-stroke-divider)",
    overflow: "hidden",
  },
  nxPanelHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderBottom: "1px solid var(--nx-stroke-divider)",
    minHeight: 36,
    fontSize: 12,
    fontWeight: "600",
  },
  nxPanelBody: {
    flex: "1",
    overflow: "auto",
    padding: 12,
  },
  nxStatusBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 22,
    paddingVertical: 0,
    paddingHorizontal: 10,
    color: "#ffffff",
    fontSize: 12,
    flexShrink: 0,
  },
  nxStatusBarItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 0,
    paddingHorizontal: 6,
    height: "100%",
  },
  nxTitleBar: {
    flexDirection: "row",
    alignItems: "center",
    height: 32,
    borderBottom: "1px solid var(--nx-stroke-divider)",
    paddingVertical: 0,
    paddingHorizontal: 8,
    WebkitAppRegion: "drag",
    flexShrink: 0,
  },
  nxTitleBarTitle: {
    flex: "1",
    textAlign: "center",
    fontSize: 12,
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  nxSplitter: {
    flexShrink: 0,
  },
  horizontal: {
    width: "100%",
    height: 1,
  },
  vertical: {
    width: 1,
    height: "100%",
  },
  nxResizeHandle: {
    position: "absolute",
    zIndex: 10,
  },
  east: {
    top: 0,
    right: -3,
    width: 6,
    height: "100%",
  },
  south: {
    bottom: -3,
    left: 0,
    width: "100%",
    height: 6,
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

export default Layout;
