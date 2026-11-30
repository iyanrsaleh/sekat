import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Macbook/html/linked.html
// Styles from D:/templates/theme/Macbook/components/linked.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Linked = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Linked</Text>
        <Text style={styles.subheading}>
          Left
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
  nxLinkedList: {
    flexDirection: "column",
    gap: 1,
    overflow: "hidden",
  },
  nxLinkedListItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 14,
    fontSize: 14,
    gap: 10,
  },
  nxLinkedNav: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    padding: 4,
  },
  nxLinkedNavItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 0,
    backgroundColor: "transparent",
    fontSize: 13,
  },
  nxLinkedBreadcrumb: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    fontSize: 12,
  },
  nxLinkedBreadcrumbItem: {
    paddingVertical: 2,
    paddingHorizontal: 4,
  },
  nxLinkedBreadcrumbSeparator: {
    fontSize: 10,
  },
  current: {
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

export default Linked;
