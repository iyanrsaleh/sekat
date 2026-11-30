import React from "react";
import { View, Avatar, StyleSheet } from "Sekat";

// From ../theme/Gnumix/html/avatar.html
// Styles from D:/templates/theme/Gnumix/components/avatar.css → StyleSheet.create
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
    width: "100%",
    height: "100%",
    borderRadius: "50%",
    objectFit: "cover",
    flexShrink: 0,
    borderWidth: undefined,
    borderStyle: "solid",
    borderColor: "rgba(255,",
    overflow: "hidden",
  },
  xsmall: {
    width: 24,
    height: 24,
    borderWidth: 1,
    fontSize: 10,
  },
  sm: {
    width: 32,
    height: 32,
    fontSize: 13,
  },
  medium: {
    width: 48,
    height: 48,
  },
  lg: {
    width: 64,
    height: 64,
    borderWidth: 3,
    fontSize: 26,
  },
  xlarge: {
    width: 100,
    height: 100,
    borderWidth: 3,
    fontSize: 40,
  },
  initials: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "500",
    color: "#ffffff",
    fontSize: 16,
  },
  avatarLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    fontSize: 14,
  },
  avatarInfo: {
    flexDirection: "column",
  },
  avatarName: {
    fontWeight: "500",
  },
  avatarDesc: {
    fontSize: 12,
    color: "#77767b",
  },
  wrap: {
    alignSelf: "flex-start",
  },
});

export default Avatar;
