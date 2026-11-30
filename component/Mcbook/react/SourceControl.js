import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Macbook/html/sourceControl.html
// Styles from D:/templates/theme/Macbook/components/sourceControl.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const SourceControl = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Source Control</Text>
        <Text style={styles.subheading}>
          Commit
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
  nxScmApp: {
    flexDirection: "column",
    height: "100%",
  },
  nxScmSidebar: {
    flexDirection: "column",
    width: 260,
    borderRight: "1px solid var(--nx-stroke-divider)",
    overflow: "hidden",
  },
  nxScmHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderBottom: "1px solid var(--nx-stroke-divider)",
  },
  nxScmHeaderTitle: {
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  nxScmInputArea: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderBottom: "1px solid var(--nx-stroke-divider)",
  },
  nxScmInput: {
    width: "100%",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--nx-stroke-card)",
    fontSize: 13,
    minHeight: 60,
  },
  nxScmActions: {
    flexDirection: "row",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  nxScmFileList: {
    flex: "1",
    overflowY: "auto",
    paddingVertical: 4,
    paddingHorizontal: 0,
  },
  nxScmSection: {
    borderBottom: "1px solid var(--nx-stroke-divider)",
  },
  nxScmSectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 12,
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "0.3px",
    gap: 6,
  },
  nxScmFileItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 4,
    paddingRight: 12,
    paddingBottom: 4,
    paddingLeft: 24,
    fontSize: 13,
    gap: 8,
  },
  nxScmFileStatus: {
    fontSize: 10,
    fontWeight: "600",
    paddingVertical: 1,
    paddingHorizontal: 5,
    textTransform: "uppercase",
  },
  modified: {
    backgroundColor: "#fce100",
    color: "#000000",
  },
  added: {
    backgroundColor: "rgba(45, 211, 111, 0.1)",
    color: "#2dd36f",
  },
  deleted: {
    backgroundColor: "#eb4d4b",
    color: "#ffffff",
  },
  nxScmMain: {
    flex: "1",
    overflow: "auto",
    padding: 16,
  },
  nxScmDiff: {
    fontSize: 12,
    lineHeight: 1.5,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--nx-stroke-card)",
    overflow: "hidden",
  },
  nxScmDiffLine: {
    paddingVertical: 1,
    paddingHorizontal: 12,
  },
  removed: {
    backgroundColor: "rgba(235, 77, 75, 0.1)",
    color: "#eb4d4b",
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

export default SourceControl;
