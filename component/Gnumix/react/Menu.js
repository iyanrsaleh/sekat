import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Gnumix/html/menu.html
// Styles from D:/templates/theme/Gnumix/components/menu.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Menu = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Menu</Text>
        <Text style={styles.subheading}>
          📄New File 📂Open File 💾Save ⚙Settings ❓Help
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
  container: {
    flexDirection: "column",
    backgroundColor: "rgba(40, 40, 40, 0.95)",
    borderWidth: undefined,
    borderStyle: "solid",
    borderColor: "rgba(255,",
    borderRadius: 8,
    paddingVertical: 5,
    paddingHorizontal: 0,
    minWidth: 180,
    maxWidth: 320,
  },
  menuItem: {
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
  menuSeparator: {
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    marginVertical: 4,
    marginHorizontal: 0,
  },
  menuIcon: {
    width: 20,
    textAlign: "center",
    flexShrink: 0,
  },
  menuLabel: {
    flex: "1",
  },
  menuAccelerator: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.4)",
    paddingLeft: 16,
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
