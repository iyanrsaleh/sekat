import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Gnumix/html/tabs.html
// Styles from D:/templates/theme/Gnumix/components/tabs.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Tabs = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Tabs</Text>
        <Text style={styles.subheading}>
          Overview Details Settings Disabled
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
  tabs: {
    flexDirection: "row",
    borderBottom: "1px solid var(--border-color)",
    gap: 0,
    backgroundColor: "transparent",
  },
  tab: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    fontSize: 13,
    color: "#5e5c64",
    borderBottom: "none",
    marginBottom: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    position: "relative",
    fontWeight: "400",
    borderRight: "2px solid transparent",
    marginRight: -1,
    borderRadius: 0,
  },
  selected: {
    fontWeight: "500",
    borderBottomColor: "transparent",
    backgroundColor: "rgba(0, 0, 0, 0.06)",
  },
  disabled: {
    opacity: 0.4,
  },
  tabClose: {
    width: 16,
    height: 16,
    borderRadius: "50%",
    borderWidth: 0,
    backgroundColor: "transparent",
    color: "#5e5c64",
    fontSize: 10,
    lineHeight: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 0,
    marginLeft: 4,
    opacity: 0,
  },
  sm: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    fontSize: 11,
  },
  lg: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    fontSize: 14,
  },
  iconOnly: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    justifyContent: "center",
  },
  vertical: {
    flexDirection: "column",
    borderBottom: "none",
    borderRight: "1px solid var(--border-color)",
    gap: 2,
    paddingVertical: 4,
    paddingHorizontal: 0,
  },
  tabsVertical: {
    flexDirection: "column",
    borderBottom: "none",
    borderRight: "1px solid var(--border-color)",
    gap: 2,
    paddingVertical: 4,
    paddingHorizontal: 0,
  },
  tabBar: {
    flexDirection: "column",
  },
  tabContent: {
    padding: 12,
    fontSize: 14,
  },
  accordion: {
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--border-color)",
    overflow: "hidden",
  },
  accordionSection: {
    borderBottom: "none",
  },
  accordionHeader: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    fontSize: 14,
    fontWeight: "500",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  accordionBody: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    fontSize: 14,
    color: "#5e5c64",
    lineHeight: 1.5,
    borderTop: "1px solid var(--border-color)",
    animation: "accordionOpen 0.2s ease",
  },
  breadcrumb: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    fontSize: 13,
    color: "#77767b",
    flexWrap: "wrap",
  },
  breadcrumbItem: {
    color: "#5e5c64",
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 4,
  },
  breadcrumbSeparator: {
    color: "#77767b",
    paddingVertical: 0,
    paddingHorizontal: 2,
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

export default Tabs;
