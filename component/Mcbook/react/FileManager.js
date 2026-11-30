import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Macbook/html/file-manager.html
// Styles from D:/templates/theme/Macbook/components/file-manager.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const FileManager = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>File Manager</Text>
        <Text style={styles.subheading}>
          ←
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
  nxFmApp: {
    flexDirection: "column",
    height: "100%",
  },
  nxFmToolbar: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderBottom: "1px solid var(--nx-stroke-divider)",
    gap: 6,
    minHeight: 40,
  },
  nxFmToolbarBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: 28,
    height: 28,
    borderWidth: 0,
    backgroundColor: "transparent",
  },
  nxFmToolbarDivider: {
    width: 1,
    height: 20,
    marginVertical: 0,
    marginHorizontal: 4,
  },
  nxFmBreadcrumb: {
    flexDirection: "row",
    alignItems: "center",
    flex: "1",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--nx-stroke-card)",
    fontSize: 12,
    gap: 4,
    overflow: "hidden",
    marginVertical: 0,
    marginHorizontal: 8,
  },
  nxFmBreadcrumbSegment: {
    paddingVertical: 2,
    paddingHorizontal: 4,
  },
  nxFmBreadcrumbSeparator: {
    fontSize: 10,
  },
  nxFmContent: {
    flexDirection: "row",
    flex: "1",
    overflow: "hidden",
  },
  nxFmFileList: {
    flex: "1",
    overflowY: "auto",
    padding: 4,
  },
  nxFmFileItem: {
    flexDirection: "column",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderWidth: 0,
    backgroundColor: "transparent",
    fontSize: 13,
    gap: 6,
    width: "100%",
    textAlign: "center",
  },
  nxFmFileIcon: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: 32,
    height: 32,
    flexShrink: 0,
    fontSize: 24,
  },
  nxFmFileName: {
    flex: "1",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  nxFmFileInfo: {
    fontSize: 12,
    flexShrink: 0,
  },
  grid: {
    gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))",
    gap: 4,
    padding: 8,
  },
  nxFmStatusBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderTop: "1px solid var(--nx-stroke-divider)",
    fontSize: 12,
    gap: 12,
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

export default FileManager;
