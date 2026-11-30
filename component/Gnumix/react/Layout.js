import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Gnumix/html/layout.html
// Styles from D:/templates/theme/Gnumix/components/layout.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Layout = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Layout</Text>
        <Text style={styles.subheading}>
          📄 main.js Ln 42, Col 12 UTF-8 JavaScript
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
  search: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    left: 8,
    top: "50%",
    transform: "translateY(-50%)",
    zIndex: 1,
    -UiconSize: "14px",
    fontSize: 14,
    color: "#5e5c64",
  },
  uicon: {
    position: "absolute",
    left: 8,
    top: "50%",
    transform: "translateY(-50%)",
    zIndex: 1,
    -UiconSize: "14px",
    fontSize: 14,
    color: "#5e5c64",
  },
  searchInput: {
    minHeight: 32,
    width: "100%",
    paddingTop: 4,
    paddingRight: 8,
    paddingBottom: 4,
    paddingLeft: 28,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--border-color)",
    backgroundColor: "#ffffff",
    fontSize: 14,
    color: "#9a9996",
    fontWeight: "400",
    WebkitAppearance: "none",
  },
  nxSearchInput: {
    minHeight: 32,
    width: "100%",
    paddingTop: 4,
    paddingRight: 8,
    paddingBottom: 4,
    paddingLeft: 28,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--border-color)",
    backgroundColor: "#ffffff",
    fontSize: 14,
    color: "#9a9996",
    fontWeight: "400",
    WebkitAppearance: "none",
  },
  statusbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderTop: "1px solid var(--border-color)",
    fontSize: 12,
    color: "#5e5c64",
    minHeight: 24,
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

export default Layout;
