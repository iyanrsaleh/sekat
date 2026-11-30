import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Gnumix/html/card.html
// Styles from D:/templates/theme/Gnumix/components/card.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Card = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Card</Text>
        <Text style={styles.subheading}>
          Card Title This is a basic card with content.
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
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--border-color)",
    padding: 16,
  },
  boxedList: {
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--border-color)",
    borderTop: "1px solid var(--border-color)",
    borderRadius: "0 0 6px 6px",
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

export default Card;
