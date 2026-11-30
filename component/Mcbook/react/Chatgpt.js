import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Macbook/html/chatgpt.html
// Styles from D:/templates/theme/Macbook/components/chatgpt.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Chatgpt = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Chatgpt</Text>
        <Text style={styles.subheading}>
          Write a haiku about coding U ✦ Here's a haiku about coding: Lines of code flow soft Bugs appear at midnight's glow Coffee saves the day ↑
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
    flexDirection: "column",
    height: "100%",
  },
  nxChatgptSidebar: {
    flexDirection: "column",
    width: 260,
    borderRight: "1px solid var(--nx-stroke-divider)",
    overflow: "hidden",
  },
  nxChatgptSidebarHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderBottom: "1px solid var(--nx-stroke-divider)",
  },
  nxChatgptNewChat: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "calc(100% - 24px)",
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginVertical: 8,
    marginHorizontal: 12,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--nx-stroke-card)",
    backgroundColor: "transparent",
    fontSize: 13,
    gap: 8,
  },
  nxChatgptConversations: {
    flex: "1",
    overflowY: "auto",
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  nxChatgptConversationItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 0,
    backgroundColor: "transparent",
    fontSize: 13,
    gap: 8,
    width: "100%",
    textAlign: "left",
  },
  active: {
    fontWeight: "500",
  },
  nxChatgptMain: {
    flex: "1",
    flexDirection: "column",
    overflow: "hidden",
  },
  nxChatgptMessages: {
    flex: "1",
    overflowY: "auto",
    padding: 16,
    flexDirection: "column",
    gap: 16,
    alignItems: "center",
  },
  nxChatgptMessage: {
    maxWidth: 720,
    width: "100%",
    paddingVertical: 16,
    paddingHorizontal: 0,
    flexDirection: "row",
    gap: 12,
  },
  user: {
    justifyContent: "flex-end",
  },
  nxChatgptBubble: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 14,
    lineHeight: 1.6,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--nx-stroke-divider)",
    backgroundColor: "transparent",
  },
  nxChatgptInputArea: {
    flexDirection: "row",
    justifyContent: "center",
    padding: 16,
  },
  nxChatgptInputWrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    maxWidth: 720,
    width: "100%",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--nx-stroke-card)",
    paddingVertical: 8,
    paddingHorizontal: 12,
    gap: 8,
  },
  nxChatgptInput: {
    flex: "1",
    borderWidth: 0,
    backgroundColor: "transparent",
    fontSize: 14,
    minHeight: 24,
    maxHeight: 120,
  },
  nxChatgptSend: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: 28,
    height: 28,
    borderWidth: 0,
    color: "#ffffff",
    flexShrink: 0,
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
