import React from "react";
import { View, Avatar, StyleSheet } from "Sekat";

// From ../theme/Macbook/html/avatar.html
// Styles from D:/templates/theme/Macbook/components/avatar.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const Avatar = ({
  source,
  name: userName,
  size = 40,
  style,
}) => {
  return (
    <View style={[styles.wrap, style]}>
      <Avatar source={source} name={userName} size={size} />
    </View>
  );
};

// Generated from theme CSS (no .css file shipped)
const styles = StyleSheet.create({
  avatar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "50%",
    backgroundColor: "#0f5eba",
    color: "#ffffff",
    fontWeight: "600",
    overflow: "hidden",
    flexShrink: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  xsmall: {
    width: 24,
    height: 24,
    fontSize: 10,
  },
  sm: {
    width: 28,
    height: 28,
    fontSize: 13,
  },
  medium: {
    width: 32,
    height: 32,
    fontSize: 13,
  },
  lg: {
    width: 40,
    height: 40,
    fontSize: 26,
  },
  xlarge: {
    width: 56,
    height: 56,
    fontSize: 40,
  },
  initials: {
    backgroundColor: "#0f5eba",
  },
  avatarLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  avatarInfo: {
    flexDirection: "column",
  },
  avatarName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#242424",
  },
  avatarDesc: {
    fontSize: 12,
    color: "#616161",
  },
  wrap: {
    alignSelf: "flex-start",
  },
});

export default Avatar;
