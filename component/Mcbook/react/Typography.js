import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Macbook/html/typography.html
// Styles from D:/templates/theme/Macbook/components/typography.css → StyleSheet.create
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
  "nxHeading-1": {
    fontSize: 28,
    fontWeight: "600",
    lineHeight: 1.2,
    margin: 0,
    WebkitFontSmoothing: "antialiased",
    MozOsxFontSmoothing: "grayscale",
  },
  "nxHeading-2": {
    fontSize: 24,
    fontWeight: "600",
    lineHeight: 1.25,
    margin: 0,
    WebkitFontSmoothing: "antialiased",
    MozOsxFontSmoothing: "grayscale",
  },
  "nxHeading-3": {
    fontSize: 20,
    fontWeight: "600",
    lineHeight: 1.3,
    margin: 0,
    WebkitFontSmoothing: "antialiased",
    MozOsxFontSmoothing: "grayscale",
  },
  "nxHeading-4": {
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 1.35,
    margin: 0,
  },
  "nxSubtitle-1": {
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 1.4,
    margin: 0,
  },
  "nxSubtitle-2": {
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 1.4,
    margin: 0,
  },
  "nxBody-1": {
    fontSize: 14,
    fontWeight: "400",
    lineHeight: 1.5,
    margin: 0,
  },
  "nxBody-2": {
    fontSize: 12,
    fontWeight: "400",
    lineHeight: 1.5,
    margin: 0,
  },
  "nxCaption-1": {
    fontSize: 12,
    fontWeight: "400",
    lineHeight: 1.4,
    margin: 0,
  },
  "nxCaption-2": {
    fontSize: 10,
    fontWeight: "400",
    lineHeight: 1.4,
    margin: 0,
  },
  nxCode: {
    fontSize: 13,
    lineHeight: 1.5,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  nxCodeBlock: {
    fontSize: 13,
    lineHeight: 1.6,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--nx-stroke-card)",
    paddingVertical: 12,
    paddingHorizontal: 16,
    overflowX: "auto",
  },
  nxLink: {
    fontSize: "inherit",
  },
  nxTextDisabled: {
    opacity: 0.6,
  },
  nxTextEllipsis: {
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  nxTextTruncate: {
    WebkitLineClamp: "2",
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
  },
  nxTextCenter: {
    textAlign: "center",
  },
  nxTextRight: {
    textAlign: "right",
  },
  nxKbd: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--nx-stroke-card)",
    fontSize: 11,
    lineHeight: 1,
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

export default Typography;
