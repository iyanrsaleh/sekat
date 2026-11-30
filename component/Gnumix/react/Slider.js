import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Gnumix/html/slider.html
// Styles from D:/templates/theme/Gnumix/components/slider.css → StyleSheet.create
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
    gap: 10,
    flex: "1",
  },
  sliderIcon: {
    flexShrink: 0,
    color: "#5e5c64",
    fontSize: 16,
  },
  sliderValue: {
    minWidth: 32,
    textAlign: "right",
    fontSize: 13,
    color: "#5e5c64",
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
