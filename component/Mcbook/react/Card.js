import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Macbook/html/card.html
// Styles from D:/templates/theme/Macbook/components/card.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Card = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Card</Text>
        <Text style={styles.subheading}>
          Ini hanya screen contoh sederhana untuk navigasi.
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
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#d2d2d7)",
    borderRadius: 12,
    padding: 16,
  },
  boxedList: {
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#d2d2d7)",
    borderRadius: "0 0 var(--radius-xl, 12px) var(--radius-xl, 12px)",
    backgroundColor: "#ffffff",
    borderTop: "1px solid var(--neutral-stroke-2, #d2d2d7)",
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
