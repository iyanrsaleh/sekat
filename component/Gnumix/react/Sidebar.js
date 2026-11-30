import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Gnumix/html/sidebar.html
// Styles from D:/templates/theme/Gnumix/components/sidebar.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Sidebar = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Sidebar</Text>
        <Text style={styles.subheading}>
          📁 Documents 📁 Pictures 📁 Music 📁 Videos 📁 Downloads ⚙ Settings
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
  navigationSidebar: {
    width: 240,
    flexDirection: "column",
    padding: 6,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    fontSize: 14,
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

export default Sidebar;
