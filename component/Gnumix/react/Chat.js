import React from "react";
import { View, Text, StyleSheet, JsonView } from "Sekat";

// From ../theme/Gnumix/html/chat.html
// Styles from D:/templates/theme/Gnumix/components/chat.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Chat = ({ route }) => {
  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Text style={styles.heading}>Chat</Text>
        <Text style={styles.subheading}>
          U You How do I create a button? AI Assistant Use the .button class from the component library.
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
    flexDirection: "row",
    height: "100%",
    overflow: "hidden",
  },
  berandaChatPanelHost: {
    flex: "1",
    minHeight: 0,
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
