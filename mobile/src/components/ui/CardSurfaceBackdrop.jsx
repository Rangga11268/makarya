import React, { useId } from "react";
import { View, StyleSheet } from "react-native";
import Svg, { Defs, LinearGradient, Stop, Rect, Line } from "react-native-svg";

/**
 * CardSurfaceBackdrop
 * Quiet, restrained tonal surface gradient with a subtle top specular
 * hairline — avoids flat #FFFFFF without introducing decorative AI clutter.
 */
export function CardSurfaceBackdrop({ variant = "default" }) {
  const uid = useId().replace(/:/g, "");
  const isActive = variant === "active";

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <Defs>
          <LinearGradient
            id={`csBg-${uid}`}
            x1="0"
            y1="0"
            x2="0"
            y2="100"
            gradientUnits="userSpaceOnUse"
          >
            <Stop offset="0%" stopColor="#FFFFFF" />
            <Stop
              offset="100%"
              stopColor={isActive ? "#EFF6FF" : "#F8FAFC"}
            />
          </LinearGradient>
        </Defs>

        {/* Quiet Vertical Tonal Gradient */}
        <Rect x="0" y="0" width="100" height="100" fill={`url(#csBg-${uid})`} />

        {/* Subtle Top Specular Hairline */}
        <Line
          x1="0"
          y1="0.5"
          x2="100"
          y2="0.5"
          stroke={isActive ? "#BFDBFE" : "#FFFFFF"}
          strokeWidth="1"
          strokeOpacity="0.9"
        />
      </Svg>
    </View>
  );
}
