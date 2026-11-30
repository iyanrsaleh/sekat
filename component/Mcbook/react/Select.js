import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Macbook/html/select.html
// Styles from D:/templates/theme/Macbook/components/select.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Select = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Select</Text>
        <Text style={styles.subheading}>
          Select an option... Option 1 Option 2 Option 3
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
  select: {
    WebkitAppearance: "none",
    MozAppearance: "none",
    minHeight: 80,
    paddingTop: 5,
    paddingRight: 32,
    paddingBottom: 5,
    paddingLeft: 10,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#d1d1d1)",
    borderRadius: 2,
    backgroundColor: "#0f5eba",
    color: "#ffffff",
    fontSize: 14,
    width: "100%",
    backgroundImage: "none",
    charset=utf-8,%3csvg xmlns='http: "//www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath fill='%23616161' d='M1.41 0L6 4.58 10.59 0 12 1.41l-6 6-6-6z'/%3E%3C/svg%3E\")",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "right 10px center",
    padding: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  nxSelect: {
    WebkitAppearance: "none",
    MozAppearance: "none",
    minHeight: 80,
    paddingTop: 5,
    paddingRight: 32,
    paddingBottom: 5,
    paddingLeft: 10,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#d1d1d1)",
    borderRadius: 2,
    backgroundColor: "#0f5eba",
    color: "#ffffff",
    fontSize: 14,
    width: "100%",
    backgroundImage: "none",
    charset=utf-8,%3csvg xmlns='http: "//www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath fill='%23616161' d='M1.41 0L6 4.58 10.59 0 12 1.41l-6 6-6-6z'/%3E%3C/svg%3E\")",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "right 10px center",
    padding: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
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

export default Select;
