import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "Sekat";

// From ../theme/IDE/html/alert.html
// Styles from D:/templates/theme/IDE/components/alert.css → StyleSheet.create
// Nxdom API: AndroTv/assets/modules/index.js

const VARIANT_ICONS = {
  "info": "ℹ️",
  "success": "✅",
  "warning": "⚠️",
  "error": "❌",
};

const Alert = ({
  variant = "info",
  title,
  children,
  icon,
  closable = false,
  onClose,
  style,
}) => {
  const resolvedIcon = icon !== undefined ? icon : VARIANT_ICONS[variant];

  return (
    <View style={[styles.container, styles[variant], style]}>
      {resolvedIcon != null && resolvedIcon !== false ? (
        <Text style={styles.icon}>{resolvedIcon}</Text>
      ) : null}
      <View style={styles.body}>
        {title ? <Text style={styles.title}>{title}</Text> : null}
        {children != null ? <Text style={styles.message}>{children}</Text> : null}
      </View>
      {closable ? (
        <TouchableOpacity onPress={onClose}>
          <Text style={styles.close}>×</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

// Generated from theme CSS (no .css file shipped)
const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 4,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "transparent",
    fontSize: 13,
    lineHeight: 1.5,
  },
  info: {
    backgroundColor: "rgba(15, 94, 186, 0.15)",
    borderColor: "rgba(77, 163, 226, 0.3)",
    color: "#4da3e2",
  },
  success: {
    backgroundColor: "rgba(15, 123, 15, 0.15)",
    borderColor: "rgba(108, 203, 95, 0.3)",
    color: "#6ccb5f",
  },
  warning: {
    backgroundColor: "rgba(157, 93, 0, 0.15)",
    borderColor: "rgba(252, 225, 0, 0.3)",
    color: "#fce100",
  },
  error: {
    backgroundColor: "rgba(196, 43, 28, 0.15)",
    borderColor: "rgba(255, 153, 164, 0.3)",
    color: "#ff99a4",
  },
  icon: {
    flexShrink: 0,
    fontSize: 18,
    lineHeight: 1,
    marginTop: 1,
  },
  close: {
    flexShrink: 0,
    backgroundColor: "none",
    borderWidth: 0,
    fontSize: 16,
    opacity: 0.6,
    padding: 0,
    color: "inherit",
  },
  body: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 4,
  },
  message: {
    fontSize: 14,
  },
});

export default Alert;
