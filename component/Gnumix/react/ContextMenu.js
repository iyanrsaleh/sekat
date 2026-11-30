import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Gnumix/html/context-menu.html
// Styles from D:/templates/theme/Gnumix/components/context-menu.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const ContextMenu = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Context Menu</Text>
        <Text style={styles.subheading}>
          📄New FileCtrl+N 📂New Folder ✂CutCtrl+X 📋CopyCtrl+C 📌PasteCtrl+V 🗑DeleteDel 📦Archive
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
  contextMenu: {
    position: "fixed",
    backgroundColor: "rgba(40, 40, 40, 0.95)",
    borderWidth: undefined,
    borderStyle: "solid",
    borderColor: "rgba(255,",
    borderRadius: 8,
    paddingVertical: 5,
    paddingHorizontal: 0,
    minWidth: 200,
    maxWidth: 300,
    zIndex: 9999,
  },
  visible: {
    animation: "ctxFadeIn 0.12s ease",
  },
  ctxItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 15,
    fontSize: 14,
    color: "#eeeeee",
    borderWidth: 0,
    backgroundColor: "transparent",
    textAlign: "left",
    width: "100%",
  },
  disabled: {
    opacity: 0.4,
  },
  ctxSeparator: {
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    marginVertical: 4,
    marginHorizontal: 0,
  },
  ctxIcon: {
    width: 18,
    textAlign: "center",
    flexShrink: 0,
    fontSize: 16,
  },
  ctxLabel: {
    flex: "1",
  },
  ctxAccelerator: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.4)",
    paddingLeft: 16,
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

export default ContextMenu;
