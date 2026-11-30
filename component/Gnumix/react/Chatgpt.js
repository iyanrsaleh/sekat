import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Gnumix/html/chatgpt.html
// Styles from D:/templates/theme/Gnumix/components/chatgpt.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Chatgpt = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Chatgpt</Text>
        <Text style={styles.subheading}>
          Write a haiku about coding U ✦ Here's a haiku about coding: Lines of code flow softBugs appear at midnight's glowCoffee saves the day ↑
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
  nxChatgptApp: {
    flexDirection: "row",
    height: "100%",
    overflow: "hidden",
    backgroundColor: "#000",
  },
  nxChatgptWebview: {
    flex: "1",
    width: "100%",
    height: "100%",
    borderWidth: 0,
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

export default Chatgpt;
