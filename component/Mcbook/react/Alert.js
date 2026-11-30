import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "Sekat";

// From ../theme/Macbook/html/alert.html
// Styles from D:/templates/theme/Macbook/components/alert.css → StyleSheet.create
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
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "transparent",
    fontSize: 13,
    lineHeight: 1.5,
  },
  info: {
    backgroundColor: "#e8f4fd",
    borderColor: "#b3d9f2",
    color: "#004ba0",
  },
  success: {
    backgroundColor: "#e8f8ed",
    borderColor: "#8ce8aa",
    color: "#1a6b30",
  },
  warning: {
    backgroundColor: "#fff8ec",
    borderColor: "#f5d98a",
    color: "#6b4d00",
  },
  error: {
    backgroundColor: "#fef1f0",
    borderColor: "#f2b8b5",
    color: "#8c2517",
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
