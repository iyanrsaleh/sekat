import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Macbook/html/chat.html
// Styles from D:/templates/theme/Macbook/components/chat.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Chat = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Chat</Text>
        <Text style={styles.subheading}>
          U You How do I create a button in CSS? AI Assistant To create a button in CSS, you can use the .button class from the Fluen component librar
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
  nxChatApp: {
    flexDirection: "column",
    height: "100%",
  },
  nxChatHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderBottom: "1px solid var(--nx-stroke-divider)",
    minHeight: 44,
  },
  nxChatHeaderTitle: {
    fontSize: 14,
    fontWeight: "600",
  },
  nxChatMessages: {
    flex: "1",
    overflowY: "auto",
    padding: 16,
    flexDirection: "column",
    gap: 12,
  },
  nxChatMessage: {
    flexDirection: "row",
    gap: 10,
    maxWidth: "80%",
  },
  user: {
    alignSelf: "flex-end",
    flexDirection: "row-reverse",
  },
  assistant: {
    alignSelf: "flex-start",
  },
  nxChatBubble: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    lineHeight: 1.5,
    wordWrap: "break-word",
    color: "#ffffff",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--nx-stroke-divider)",
  },
  nxChatAvatar: {
    width: 28,
    height: 28,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    fontSize: 12,
    fontWeight: "600",
  },
  nxChatInputArea: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderTop: "1px solid var(--nx-stroke-divider)",
    gap: 8,
  },
  nxChatInput: {
    flex: "1",
    minHeight: 36,
    maxHeight: 120,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--nx-stroke-card)",
    fontSize: 14,
  },
  nxChatSend: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: 36,
    height: 36,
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

export default Chat;
