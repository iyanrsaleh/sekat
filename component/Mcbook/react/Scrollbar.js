import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Macbook/html/scrollbar.html
// Styles from D:/templates/theme/Macbook/components/scrollbar.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Scrollbar = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Scrollbar</Text>
        <Text style={styles.subheading}>
          Item 1 Item 2 Item 3 Item 4 Item 5 Item 6 Item 7 Item 8 Item 9 Item 10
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
  nxScrollbarThin: {
    width: 4,
    height: 4,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "transparent",
  },
  nxScrollbarOverlay: {
    scrollbarWidth: "thin",
    scrollbarColor: "transparent transparent",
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

export default Scrollbar;
