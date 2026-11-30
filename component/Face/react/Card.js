import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Face/html/card.html
// Styles from D:/templates/theme/Face/components/card.css → StyleSheet.create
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
    borderRadius: 8,
    padding: 16,
  },
  boxedList: {
    backgroundColor: "#ffffff",
    borderRadius: "0 0 var(--radius-md, 8px) var(--radius-md, 8px)",
    borderTop: "1px solid var(--neutral-stroke-1, #dadde1)",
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
