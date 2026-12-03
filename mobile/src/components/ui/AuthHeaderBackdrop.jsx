import React from "react";
import { View, StyleSheet } from "react-native";
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Path,
  Polygon,
  Circle,
  Line,
  Rect,
} from "react-native-svg";

/**
 * AuthHeaderBackdrop
 * Shared Midnight Navy -> Deep Sapphire gradient header canvas with a
 * geometric SVG facet & wireframe motif.
 */
export function AuthHeaderBackdrop() {
  return (
    <View style={styles.heroBackdrop} pointerEvents="none">
      <Svg
        style={StyleSheet.absoluteFill}
        width="100%"
        height="100%"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <Defs>
          <LinearGradient
            id="ahCanvasGrad"
            x1="0"
            y1="0"
            x2="100"
            y2="100"
            gradientUnits="userSpaceOnUse"
          >
            <Stop offset="0%" stopColor="#07101E" />
            <Stop offset="55%" stopColor="#0D1E3A" />
            <Stop offset="100%" stopColor="#162F56" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100" height="100" fill="url(#ahCanvasGrad)" />
      </Svg>
      <View style={styles.svgCornerWrap}>
        <Svg width={240} height={240} viewBox="0 0 240 240" fill="none">
          <Defs>
            <LinearGradient id="ahFacetA" x1="0" y1="0" x2="240" y2="240" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#38BDF8" stopOpacity="0.22" />
              <Stop offset="100%" stopColor="#2563EB" stopOpacity="0.04" />
            </LinearGradient>
            <LinearGradient id="ahFacetB" x1="240" y1="0" x2="40" y2="220" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#818CF8" stopOpacity="0.2" />
              <Stop offset="100%" stopColor="#312E81" stopOpacity="0.03" />
            </LinearGradient>
            <LinearGradient id="ahStroke" x1="20" y1="20" x2="220" y2="220" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
              <Stop offset="55%" stopColor="#6366F1" stopOpacity="0.3" />
              <Stop offset="100%" stopColor="#6366F1" stopOpacity="0.05" />
            </LinearGradient>
          </Defs>

          {/* Translucent Isometric Ribbon Facets */}
          <Polygon points="110,-10 250,-10 250,130 165,85" fill="url(#ahFacetA)" />
          <Polygon points="165,85 250,130 250,235 125,165" fill="url(#ahFacetB)" />
          <Polygon points="55,40 165,85 125,165 35,110" fill="url(#ahFacetA)" opacity="0.55" />

          {/* Architectural Wireframe M-Chevron & Grid Lines */}
          <Path
            d="M 48 16 L 122 108 L 198 16 L 236 58"
            stroke="url(#ahStroke)"
            strokeWidth={1.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M 74 150 L 146 66 L 222 148"
            stroke="url(#ahStroke)"
            strokeWidth={1.1}
            strokeDasharray="4 4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Line x1="122" y1="108" x2="122" y2="210" stroke="url(#ahStroke)" strokeWidth={1} />
          <Line x1="165" y1="85" x2="235" y2="85" stroke="url(#ahStroke)" strokeWidth={1} />

          {/* Subtle Constellation Nodes */}
          <Circle cx="122" cy="108" r="3.5" fill="#38BDF8" fillOpacity="0.7" />
          <Circle cx="165" cy="85" r="2.8" fill="#818CF8" fillOpacity="0.7" />
          <Circle cx="198" cy="16" r="2.5" fill="#E0F2FE" fillOpacity="0.55" />
          <Circle cx="146" cy="66" r="2.2" fill="#38BDF8" fillOpacity="0.5" />
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heroBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 270,
    backgroundColor: "#091424",
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: "hidden",
  },
  svgCornerWrap: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 240,
    height: 240,
  },
});
