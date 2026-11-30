import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Gnumix/html/file-manager.html
// Styles from D:/templates/theme/Gnumix/components/file-manager.css → StyleSheet.create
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
    flex: "1 1 auto",
    minHeight: 0,
    height: "100%",
    width: "100%",
    fontSize: 14,
    overflow: "hidden",
  },
  nxFmToolbar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderBottom: "1px solid var(--border-color)",
    flexShrink: 0,
    minWidth: 26,
    minHeight: 26,
    padding: 2,
    fontSize: 13,
  },
  uicon: {
    -UiconSize: "14px !important",
  },
  active: {
    backgroundColor: "rgba(0, 0, 0, 0.10)",
    fontWeight: "500",
  },
  nxFmTabbar: {
    borderBottom: "1px solid var(--border-color)",
    flexShrink: 0,
    overflowX: "auto",
    overflowY: "hidden",
    height: 4,
    backgroundColor: "rgba(0, 0, 0, 0.2)",
    borderRadius: 2,
  },
  fmTabsContainer: {
    flexDirection: "row",
    gap: 2,
    paddingVertical: 4,
    paddingHorizontal: 8,
    flex: "1",
  },
  fmTab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: "rgba(0, 0, 0, 0.04)",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "transparent",
    borderRadius: "6px 6px 0 0",
    fontSize: 12,
    flexShrink: 0,
    maxWidth: 200,
  },
  fmTabTitle: {
    overflow: "hidden",
    textOverflow: "ellipsis",
    flex: "1",
  },
  fmTabClose: {
    width: 16,
    height: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 3,
    fontSize: 14,
    lineHeight: 1,
    color: "#77767b",
    flexShrink: 0,
  },
  nxFmPathbar: {
    flex: "1",
    marginVertical: 0,
    marginHorizontal: 4,
    minHeight: 28,
    paddingVertical: 2,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--border-color)",
    fontSize: 13,
  },
  nxFmBody: {
    flexDirection: "row",
    flex: "1 1 auto",
    minHeight: 0,
    overflow: "hidden",
  },
  nxFmSidebar: {
    width: 200,
    minWidth: 160,
    maxWidth: 480,
    minHeight: 0,
    backgroundColor: "var(--border-color)",
    color: "var(--window-fg-color)",
    borderRight: "1px solid var(--border-color)",
    overflowY: "auto",
    paddingVertical: 6,
    paddingHorizontal: 0,
    flexShrink: 0,
    flexDirection: "column",
  },
  nxFmSidebarResizer: {
    width: 2,
    flexShrink: 0,
    backgroundColor: "transparent",
  },
  fmPlace: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 0,
    fontSize: 10,
    color: "var(--window-fg-color)",
    borderWidth: 0,
    backgroundColor: "none",
    width: "100%",
    textAlign: "left",
    opacity: 0.6,
  },
  fmPlaceIcon: {
    width: 20,
    height: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  uiconImg: {
    -UiconSize: "24px",
  },
  fmSectionLabel: {
    paddingTop: 8,
    paddingHorizontal: 12,
    paddingBottom: 4,
    fontSize: 11,
    fontWeight: "600",
    color: "#77767b",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  fmDrivesSection: {
    flexShrink: 0,
  },
  fmTree: {
    paddingVertical: 2,
    paddingHorizontal: 0,
    fontSize: 12,
    overflowY: "auto",
    flex: "1",
  },
  fmTreeItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingTop: 3,
    paddingRight: 8,
    paddingBottom: 3,
    paddingLeft: 60,
    borderRadius: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    color: "var(--window-fg-color)",
  },
  fmTreeArrow: {
    fontSize: 8,
    color: "#77767b",
    width: 12,
    textAlign: "center",
    flexShrink: 0,
  },
  expanded: {
    transform: "rotate(90deg)",
  },
  fmTreeIcon: {
    width: 18,
    flexShrink: 0,
    flexDirection: "row",
    alignItems: "center",
  },
  fmTreeLabel: {
    flex: "1",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  nxFmContent: {
    flex: "1 1 auto",
    minWidth: 0,
    minHeight: 0,
    flexDirection: "column",
    overflow: "hidden",
  },
  nxFmGrid: {
    gridTemplateColumns: "repeat(auto-fill, minmax(80px, 1fr))",
    gap: 4,
    padding: 8,
    overflowY: "auto",
    flex: "1 1 auto",
    minHeight: 0,
    alignContent: "start",
    position: "relative",
  },
  fmSelectBox: {
    position: "absolute",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#3584e4)",
    backgroundColor: "rgba(53, 132, 228, 0.15)",
    zIndex: 5,
  },
  hasEmpty: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  fmItem: {
    flexDirection: "column",
    alignItems: "center",
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 6,
    textAlign: "center",
    minHeight: 72,
    width: "100%",
    minWidth: 0,
    justifyContent: "flex-start",
  },
  selected: {
    backgroundColor: "rgba(53, 132, 228, 0.12)",
  },
  fmDragging: {
    opacity: 0.4,
  },
  fmDragOver: {
    backgroundColor: "rgba(233, 84, 32, 0.15)",
  },
  fmIcon: {
    fontSize: 0,
    lineHeight: 1,
    width: 24,
    height: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  icon: {
    width: 24,
    height: 24,
  },
  fmName: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 1.3,
    maxWidth: "100%",
    width: "100%",
    flexShrink: 0,
    WebkitLineClamp: "2",
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
    wordBreak: "break-word",
    flex: "1",
    textOverflow: "ellipsis",
  },
  fmDriveInfo: {
    fontSize: 9,
    color: "#77767b",
    textAlign: "center",
    lineHeight: 1.2,
    maxWidth: "100%",
    width: "100%",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  nxFmList: {
    flexDirection: "column",
    overflowY: "auto",
    flex: "1 1 auto",
    minHeight: 0,
  },
  fmListHeader: {
    flexDirection: "row",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderBottom: "1px solid var(--border-color)",
    fontSize: 12,
    fontWeight: "500",
    color: "#77767b",
    flexShrink: 0,
  },
  fmListItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderBottom: "1px solid rgba(0,0,0,0.04)",
  },
  fmSize: {
    width: 72,
    textAlign: "right",
    fontSize: 12,
    color: "#77767b",
    flexShrink: 0,
  },
  fmDate: {
    width: 130,
    textAlign: "right",
    fontSize: 12,
    color: "#77767b",
    flexShrink: 0,
  },
  nxFmBreadcrumb: {
    alignItems: "center",
    gap: 2,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderBottom: "1px solid var(--border-color)",
    flexShrink: 0,
    overflowX: "auto",
    scrollbarWidth: "none",
  },
  nxFmStatus: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 3,
    paddingHorizontal: 12,
    borderTop: "1px solid var(--border-color)",
    fontSize: 12,
    color: "#77767b",
    flex: "0 0 auto",
    flexShrink: 0,
    minHeight: 22,
    width: "100%",
  },
  nxFmEmpty: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    flex: "1",
    width: "100%",
    color: "#9a9996",
    gap: 12,
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  fmEmptyIcon: {
    fontSize: 48,
    opacity: 0.4,
  },
  fmEmptyText: {
    fontSize: 14,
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
