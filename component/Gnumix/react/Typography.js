import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Gnumix/html/typography.html
// Styles from D:/templates/theme/Gnumix/components/typography.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Typography = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Typography</Text>
        <Text style={styles.subheading}>
          Heading 1 Heading 2 Heading 3 Heading 4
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
  "title-1": {
    fontWeight: "300",
    fontSize: 32,
  },
  "title-2": {
    fontWeight: "550",
    fontSize: 27,
  },
  "title-3": {
    fontWeight: "550",
    fontSize: 20,
  },
  "title-4": {
    fontWeight: "500",
    fontSize: 17,
  },
  heading: {
    fontWeight: "500",
    fontSize: 15,
  },
  body: {
    fontSize: 14,
    lineHeight: 1.5,
  },
  captionHeading: {
    fontWeight: "500",
    fontSize: 12,
  },
  caption: {
    fontWeight: "400",
    fontSize: 12,
  },
  document: {
    fontSize: 15,
    lineHeight: 1.6,
  },
  numeric: {
    fontVariantNumeric: "tabular-nums",
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  contentContainer: {
    padding: 16,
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

export default Typography;
