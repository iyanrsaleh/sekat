import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Macbook/html/menu.html
// Styles from D:/templates/theme/Macbook/components/menu.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Menu = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Menu</Text>
        <Text style={styles.subheading}>
          Actions 📄New FileCtrl+N 📂Open FileCtrl+O 💾SaveCtrl+S ⚙Settings ❓Help 🗑Delete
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
  nxMenu: {
    flexDirection: "column",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--nx-stroke-card)",
    padding: 4,
    minWidth: 200,
    maxHeight: 400,
    overflowY: "auto",
  },
  nxMenuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 0,
    backgroundColor: "transparent",
    fontSize: 14,
    fontWeight: "400",
    gap: 10,
    textAlign: "left",
    width: "100%",
  },
  nxMenuItemIcon: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: 16,
    height: 16,
    flexShrink: 0,
  },
  nxMenuItemText: {
    flex: "1",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  nxMenuItemShortcut: {
    fontSize: 12,
    marginLeft: 20,
    flexShrink: 0,
  },
  nxMenuDivider: {
    height: 1,
    marginVertical: 4,
    marginHorizontal: 10,
  },
  nxMenuLabel: {
    paddingTop: 6,
    paddingHorizontal: 10,
    paddingBottom: 2,
    fontSize: 12,
    fontWeight: "600",
  },
  disabled: {
    opacity: 0.4,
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

export default Menu;
