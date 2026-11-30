import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Macbook/html/toolbar.html
// Styles from D:/templates/theme/Macbook/components/toolbar.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Toolbar = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Toolbar</Text>
        <Text style={styles.subheading}>
          📁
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
  nxToolbar: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderBottom: "1px solid var(--nx-stroke-divider)",
    gap: 2,
    minHeight: 36,
    flexWrap: "wrap",
  },
  nxToolbarBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: 28,
    height: 28,
    borderWidth: 0,
    backgroundColor: "transparent",
    padding: 0,
  },
  text: {
    paddingVertical: 0,
    paddingHorizontal: 8,
    gap: 6,
    fontSize: 12,
  },
  nxToolbarSeparator: {
    width: 1,
    height: 20,
    marginVertical: 0,
    marginHorizontal: 4,
  },
  nxToolbarGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  nxToolbarSpacer: {
    flex: "1",
  },
  nxToolbarLabel: {
    fontSize: 12,
    paddingVertical: 0,
    paddingHorizontal: 6,
  },
  nxToolbarDropdown: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderWidth: 0,
    backgroundColor: "transparent",
    fontSize: 12,
  },
  nxToolbarSearch: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderWidth: 0,
    borderStyle: "solid",
    borderColor: "var(--nx-stroke-card)",
    gap: 6,
    minWidth: 0,
    backgroundColor: "transparent",
    fontSize: 12,
    flex: "1",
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

export default Toolbar;
