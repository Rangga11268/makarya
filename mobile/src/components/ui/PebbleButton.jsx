import React from "react";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
} from "react-native";
import { FONTS } from "../../theme/fonts";

export const PEBBLE_VARIANTS = {
  // Vibrant Royal Sapphire Pebble
  sapphire: {
    baseColor: "#2563EB",
    gradTop: "#3B82F6",
    gradBottom: "#1D4ED8",
    textColor: "#FFFFFF",
    shadowColor: "#2563EB",
    shadowOpacity: 0.28,
    borderWidth: 0,
    borderColor: "transparent",
    sheenOpacity: 0.42,
  },
  // Dark Glass/Silicone Pebble
  dark: {
    baseColor: "#1E293B",
    gradTop: "#2E384D",
    gradBottom: "#131A29",
    textColor: "#FFFFFF",
    shadowColor: "#0F172A",
    shadowOpacity: 0.22,
    borderWidth: 0,
    borderColor: "transparent",
    sheenOpacity: 0.35,
  },
  // Deep Slate / Midnight Makarya Signature
  midnight: {
    baseColor: "#0F172A",
    gradTop: "#1E293B",
    gradBottom: "#0F172A",
    textColor: "#FFFFFF",
    shadowColor: "#0F172A",
    shadowOpacity: 0.24,
    borderWidth: 0,
    borderColor: "transparent",
    sheenOpacity: 0.32,
  },
  // Pearl White Pebble
  pearl: {
    baseColor: "#FFFFFF",
    gradTop: "#FFFFFF",
    gradBottom: "#F1F5F9",
    textColor: "#0F172A",
    shadowColor: "#64748B",
    shadowOpacity: 0.1,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    sheenOpacity: 0.52,
  },
  // Luminous Ice-Blue Pebble
  ice: {
    baseColor: "#EFF6FF",
    gradTop: "#FFFFFF",
    gradBottom: "#EFF6FF",
    textColor: "#2563EB",
    shadowColor: "#2563EB",
    shadowOpacity: 0.1,
    borderWidth: 1,
    borderColor: "#BFDBFE",
    sheenOpacity: 0.5,
  },
  // Emerald / Success Pebble
  emerald: {
    baseColor: "#059669",
    gradTop: "#10B981",
    gradBottom: "#047857",
    textColor: "#FFFFFF",
    shadowColor: "#059669",
    shadowOpacity: 0.25,
    borderWidth: 0,
    borderColor: "transparent",
    sheenOpacity: 0.4,
  },
  // Ruby / Danger Pebble
  ruby: {
    baseColor: "#DC2626",
    gradTop: "#EF4444",
    gradBottom: "#B91C1C",
    textColor: "#FFFFFF",
    shadowColor: "#DC2626",
    shadowOpacity: 0.25,
    borderWidth: 0,
    borderColor: "transparent",
    sheenOpacity: 0.4,
  },
};

export function PebbleButton({
  label,
  title,
  children,
  onPress,
  variant = "sapphire",
  size = "md",
  loading = false,
  disabled = false,
  icon: Icon,
  iconRight: IconRight,
  style,
  textStyle,
  width,
}) {
  const config = PEBBLE_VARIANTS[variant] || PEBBLE_VARIANTS.sapphire;
  const buttonText =
    label ?? title ?? (typeof children === "string" ? children : null);
  const isCircle =
    size === "circle" || size === "circle-sm" || size === "circle-lg";

  const iconSize =
    size === "circle" || size === "circle-lg"
      ? 20
      : size === "circle-sm"
        ? 17
        : size === "lg"
          ? 18
          : size === "sm"
            ? 14
            : size === "xs"
              ? 11
              : 16;

  const renderIcon = (iconProp) => {
    if (!iconProp) return null;
    if (React.isValidElement(iconProp)) return iconProp;
    try {
      return React.createElement(iconProp, {
        size: iconSize,
        color: config.textColor,
        strokeWidth: 2.2,
      });
    } catch {
      return null;
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.base,
        styles[size],
        {
          backgroundColor: config.baseColor,
          borderWidth: config.borderWidth ?? 0,
          borderColor: config.borderColor ?? "transparent",
          shadowColor: config.shadowColor,
          shadowOpacity: disabled ? 0 : config.shadowOpacity,
        },
        width ? { width } : null,
        disabled && { opacity: 0.5 },
        style,
      ]}
    >
      {/* Clipped Inner Container for Glossy Sheen (pure RN Views avoid Fabric SVG offset) */}
      <View style={styles.innerClipped} pointerEvents="none">
        <View
          style={[
            styles.sheenBottom,
            { backgroundColor: config.gradBottom, opacity: 0.45 },
          ]}
        />
        <View
          style={[
            styles.sheenTop,
            {
              backgroundColor: "#FFFFFF",
              opacity: (config.sheenOpacity || 0.4) * 0.35,
            },
          ]}
        />
      </View>

      {/* Button Content Label & Icons */}
      {loading ? (
        <ActivityIndicator size="small" color={config.textColor} />
      ) : (
        <View style={styles.content}>
          {Icon && (
            <View style={{ marginRight: buttonText ? 8 : 0 }}>
              {renderIcon(Icon)}
            </View>
          )}
          {buttonText ? (
            <Text
              style={[
                styles.text,
                styles["text_" + size],
                { color: config.textColor },
                textStyle,
              ]}
            >
              {buttonText}
            </Text>
          ) : React.isValidElement(children) ? (
            children
          ) : null}
          {IconRight && (
            <View style={{ marginLeft: buttonText ? 8 : 0 }}>
              {renderIcon(IconRight)}
            </View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
    elevation: 3,
  },
  innerClipped: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 999,
    overflow: "hidden",
  },
  sheenTop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "50%",
  },
  sheenBottom: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "45%",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  xs: {
    height: 30,
    paddingHorizontal: 12,
  },
  sm: {
    height: 38,
    paddingHorizontal: 16,
  },
  md: {
    height: 48,
    paddingHorizontal: 22,
  },
  lg: {
    height: 54,
    paddingHorizontal: 28,
  },
  circle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    paddingHorizontal: 0,
  },
  "circle-sm": {
    width: 40,
    height: 40,
    borderRadius: 20,
    paddingHorizontal: 0,
  },
  "circle-lg": {
    width: 54,
    height: 54,
    borderRadius: 27,
    paddingHorizontal: 0,
  },
  text: {
    fontFamily: FONTS.displayBold,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  text_xs: {
    fontSize: 11,
  },
  text_sm: {
    fontSize: 12,
  },
  text_md: {
    fontSize: 14,
  },
  text_lg: {
    fontSize: 15,
  },
  text_circle: {
    fontSize: 0,
  },
  "text_circle-sm": {
    fontSize: 0,
  },
  "text_circle-lg": {
    fontSize: 0,
  },
});
