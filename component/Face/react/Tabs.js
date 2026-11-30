import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Face/html/tabs.html
// Styles from D:/templates/theme/Face/components/tabs.css → StyleSheet.create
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
    fontSize: 15,
    color: "#65676b",
    borderBottom: "none",
    marginBottom: 0,
    fontWeight: "400",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    position: "relative",
    borderRight: "2px solid transparent",
    marginRight: -1,
    borderRadius: 0,
  },
  selected: {
    color: "#1877F2",
    borderBottomColor: "transparent",
    fontWeight: "600",
    backgroundColor: "#f0f0f0",
  },
  disabled: {
    opacity: 0.5,
  },
  tabClose: {
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: "#616161",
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
    fontSize: 12,
  },
  lg: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    fontSize: 16,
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
    borderRadius: 8,
    overflow: "hidden",
  },
  accordionSection: {
    borderBottom: "none",
  },
  accordionHeader: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 15,
    fontWeight: "600",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  accordionBody: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    fontSize: 15,
    color: "#65676b",
    lineHeight: 1.5,
    borderTop: "1px solid var(--border-color)",
    animation: "accordionOpen 0.2s ease",
  },
  breadcrumb: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    fontSize: 15,
    color: "#65676b",
    flexWrap: "wrap",
  },
  breadcrumbItem: {
    color: "#65676b",
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 8,
  },
  breadcrumbSeparator: {
    color: "#616161",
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
