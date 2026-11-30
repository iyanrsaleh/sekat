import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Macbook/html/slider.html
// Styles from D:/templates/theme/Macbook/components/slider.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Slider = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Slider</Text>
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
  sliderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: "1",
  },
  sliderIcon: {
    color: "#616161",
    flexShrink: 0,
  },
  sliderValue: {
    fontSize: 12,
    color: "#616161",
    minWidth: 40,
    textAlign: "right",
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

export default Slider;
