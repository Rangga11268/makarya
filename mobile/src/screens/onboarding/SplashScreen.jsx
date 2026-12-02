import React, { useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  Animated,
  StatusBar,
  Text,
  Easing,
  Platform,
} from "react-native";
import Svg, { Defs, LinearGradient, Stop, Path, G } from "react-native-svg";
import { FONTS } from "../../theme/fonts";

const AnimatedG = Animated.createAnimatedComponent(G);

export function SplashScreen({ onFinish }) {
  // 4-piece M ribbon assembly inside ONE shared 512x512 SVG coordinate space
  const leftOpacity = useRef(new Animated.Value(0)).current;
  const leftX = useRef(new Animated.Value(-80)).current;
  const leftY = useRef(new Animated.Value(60)).current;

  const rightOpacity = useRef(new Animated.Value(0)).current;
  const rightX = useRef(new Animated.Value(80)).current;
  const rightY = useRef(new Animated.Value(60)).current;

  const centerOpacity = useRef(new Animated.Value(0)).current;
  const centerY = useRef(new Animated.Value(-90)).current;

  const specularOpacity = useRef(new Animated.Value(0)).current;

  // Native-driver UI choreography
  const stageScale = useRef(new Animated.Value(1)).current;
  const ringScale = useRef(new Animated.Value(0.82)).current;
  const ringOpacity = useRef(new Animated.Value(0)).current;

  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleTranslateY = useRef(new Animated.Value(14)).current;
  const tagOpacity = useRef(new Animated.Value(0)).current;
  const tagTranslateY = useRef(new Animated.Value(10)).current;

  const barScaleX = useRef(new Animated.Value(0.01)).current;
  const exitOpacity = useRef(new Animated.Value(1)).current;
  const exitScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let isMounted = true;

    // Ambient halo ring entry
    Animated.parallel([
      Animated.timing(ringOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(ringScale, {
        toValue: 1,
        friction: 8,
        tension: 32,
        useNativeDriver: true,
      }),
    ]).start();

    // 1. Assemble M Ribbon: Left Wing -> Right Wing -> Center V Lock-in
    Animated.stagger(130, [
      Animated.parallel([
        Animated.timing(leftOpacity, {
          toValue: 1,
          duration: 360,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.spring(leftX, {
          toValue: 0,
          friction: 7,
          tension: 52,
          useNativeDriver: false,
        }),
        Animated.spring(leftY, {
          toValue: 0,
          friction: 7,
          tension: 52,
          useNativeDriver: false,
        }),
      ]),
      Animated.parallel([
        Animated.timing(rightOpacity, {
          toValue: 1,
          duration: 360,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.spring(rightX, {
          toValue: 0,
          friction: 7,
          tension: 52,
          useNativeDriver: false,
        }),
        Animated.spring(rightY, {
          toValue: 0,
          friction: 7,
          tension: 52,
          useNativeDriver: false,
        }),
      ]),
      Animated.parallel([
        Animated.timing(centerOpacity, {
          toValue: 1,
          duration: 380,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.spring(centerY, {
          toValue: 0,
          friction: 6,
          tension: 56,
          useNativeDriver: false,
        }),
      ]),
    ]).start(({ finished }) => {
      if (finished && isMounted) {
        // Reveal chrome specular edge + lock-in micro-pulse
        Animated.timing(specularOpacity, {
          toValue: 1,
          duration: 360,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }).start();

        Animated.sequence([
          Animated.timing(stageScale, {
            toValue: 1.06,
            duration: 140,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.spring(stageScale, {
            toValue: 1,
            friction: 6,
            tension: 60,
            useNativeDriver: true,
          }),
        ]).start();
      }
    });

    // 2. Staggered Wordmark & Tagline
    Animated.sequence([
      Animated.delay(520),
      Animated.parallel([
        Animated.timing(titleOpacity, {
          toValue: 1,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(titleTranslateY, {
          toValue: 0,
          duration: 450,
          easing: Easing.out(Easing.back(1.1)),
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    Animated.sequence([
      Animated.delay(660),
      Animated.parallel([
        Animated.timing(tagOpacity, {
          toValue: 1,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(tagTranslateY, {
          toValue: 0,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // 3. Smooth native-driver progress line
    Animated.timing(barScaleX, {
      toValue: 1,
      duration: 2100,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      useNativeDriver: true,
    }).start();

    // 4. Exit transition
    const exitTimer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(exitOpacity, {
          toValue: 0,
          duration: 300,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(exitScale, {
          toValue: 1.04,
          duration: 300,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start(() => {
        if (onFinish) onFinish();
      });
    }, 2500);

    return () => {
      isMounted = false;
      clearTimeout(exitTimer);
    };
  }, []);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: exitOpacity,
          transform: [{ scale: exitScale }],
        },
      ]}
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor="#091424"
        translucent
      />

      {/* Center Identity */}
      <View style={styles.centerBox}>
        <View style={styles.emblemStage}>
          <Animated.View
            style={[
              styles.haloRing,
              {
                opacity: ringOpacity,
                transform: [{ scale: ringScale }],
              },
            ]}
          />

          <Animated.View
            style={[
              styles.squircleContainer,
              { transform: [{ scale: stageScale }] },
            ]}
          >
            <Svg width={72} height={72} viewBox="0 0 512 512" fill="none">
              <Defs>
                <LinearGradient
                  id="mLeftPillar"
                  x1="80"
                  y1="420"
                  x2="160"
                  y2="90"
                  gradientUnits="userSpaceOnUse"
                >
                  <Stop offset="0%" stopColor="#1E40AF" />
                  <Stop offset="40%" stopColor="#2563EB" />
                  <Stop offset="100%" stopColor="#38BDF8" />
                </LinearGradient>
                <LinearGradient
                  id="mLeftDiag"
                  x1="160"
                  y1="90"
                  x2="270"
                  y2="280"
                  gradientUnits="userSpaceOnUse"
                >
                  <Stop offset="0%" stopColor="#60A5FA" />
                  <Stop offset="45%" stopColor="#2563EB" />
                  <Stop offset="100%" stopColor="#1E1B4B" />
                </LinearGradient>
                <LinearGradient
                  id="mRightPillar"
                  x1="350"
                  y1="90"
                  x2="440"
                  y2="420"
                  gradientUnits="userSpaceOnUse"
                >
                  <Stop offset="0%" stopColor="#C7D2FE" />
                  <Stop offset="35%" stopColor="#6366F1" />
                  <Stop offset="100%" stopColor="#3730A3" />
                </LinearGradient>
                <LinearGradient
                  id="mBottomBevel"
                  x1="220"
                  y1="360"
                  x2="290"
                  y2="260"
                  gradientUnits="userSpaceOnUse"
                >
                  <Stop offset="0%" stopColor="#0284C7" />
                  <Stop offset="100%" stopColor="#4338CA" />
                </LinearGradient>
                <LinearGradient
                  id="mCenterDiag"
                  x1="250"
                  y1="280"
                  x2="360"
                  y2="90"
                  gradientUnits="userSpaceOnUse"
                >
                  <Stop offset="0%" stopColor="#312E81" />
                  <Stop offset="55%" stopColor="#4F46E5" />
                  <Stop offset="100%" stopColor="#818CF8" />
                </LinearGradient>
                <LinearGradient
                  id="mSpecular"
                  x1="80"
                  y1="90"
                  x2="430"
                  y2="90"
                  gradientUnits="userSpaceOnUse"
                >
                  <Stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.9" />
                  <Stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
                  <Stop offset="100%" stopColor="#E0E7FF" stopOpacity="0.9" />
                </LinearGradient>
              </Defs>

              {/* Piece 1: Left Pillar & Left Wing */}
              <AnimatedG opacity={leftOpacity} x={leftX} y={leftY}>
                <Path
                  d="M 76 420 L 76 140 C 76 108, 100 84, 132 84 L 168 84 L 168 420 Z"
                  fill="url(#mLeftPillar)"
                />
                <Path
                  d="M 132 84 L 176 84 L 256 244 L 212 244 L 132 84 Z"
                  fill="url(#mLeftDiag)"
                />
                <Path
                  d="M 168 84 L 256 260 L 256 348 L 168 172 Z"
                  fill="url(#mLeftDiag)"
                />
                <Path
                  d="M 76 420 L 76 136 C 76 104, 102 84, 134 84 L 164 84 L 256 268 L 194 268 L 148 176 L 148 420 Z"
                  fill="url(#mLeftPillar)"
                />
              </AnimatedG>

              {/* Piece 2: Right Pillar & Right Wing */}
              <AnimatedG opacity={rightOpacity} x={rightX} y={rightY}>
                <Path
                  d="M 344 84 L 380 84 C 412 84, 436 108, 436 140 L 436 420 L 344 420 Z"
                  fill="url(#mRightPillar)"
                />
                <Path
                  d="M 256 332 L 344 156 L 344 420 L 256 348 Z"
                  fill="url(#mBottomBevel)"
                />
                <Path
                  d="M 436 420 L 436 136 C 436 104, 410 84, 378 84 L 348 84 L 256 268 L 318 268 L 364 176 L 364 420 Z"
                  fill="url(#mRightPillar)"
                />
              </AnimatedG>

              {/* Piece 3: Center V Chevron */}
              <AnimatedG opacity={centerOpacity} y={centerY}>
                <Path
                  d="M 256 260 L 344 84 L 380 84 L 256 332 Z"
                  fill="url(#mCenterDiag)"
                />
                <Path
                  d="M 164 84 L 256 268 L 348 84 L 386 84 L 276 304 C 264 328, 248 328, 236 304 L 126 84 Z"
                  fill="url(#mCenterDiag)"
                />
              </AnimatedG>

              {/* Piece 4: Chrome Specular Edge Highlight */}
              <AnimatedG opacity={specularOpacity}>
                <Path
                  d="M 84 136 C 84 110, 106 90, 134 90 L 160 90 L 256 276 L 352 90 L 378 90 C 406 90, 428 110, 428 136"
                  stroke="url(#mSpecular)"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </AnimatedG>
            </Svg>
          </Animated.View>
        </View>

        {/* Staggered Wordmark */}
        <Animated.Text
          style={[
            styles.brandTitle,
            {
              opacity: titleOpacity,
              transform: [{ translateY: titleTranslateY }],
            },
          ]}
        >
          Makarya
        </Animated.Text>

        <Animated.Text
          style={[
            styles.tagline,
            {
              opacity: tagOpacity,
              transform: [{ translateY: tagTranslateY }],
            },
          ]}
        >
          Kolaborasi Talenta Kampus & UMKM
        </Animated.Text>

        {/* Hairline 60fps Progress Line */}
        <View style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressBar,
              {
                transform: [{ scaleX: barScaleX }],
              },
            ]}
          />
        </View>
      </View>

      {/* Quiet Minimal Footer (No Capsule) */}
      <Animated.View style={[styles.footer, { opacity: tagOpacity }]}>
        <Text style={styles.footerText}>Escrow Platform Terverifikasi</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#091424",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Platform.OS === "ios" ? 58 : 42,
  },
  centerBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emblemStage: {
    width: 140,
    height: 140,
    alignItems: "center",
    justifyContent: "center",
  },
  haloRing: {
    position: "absolute",
    width: 126,
    height: 126,
    borderRadius: 36,
    borderWidth: 1,
    borderColor: "rgba(96, 165, 250, 0.22)",
    backgroundColor: "rgba(59, 130, 246, 0.06)",
  },
  squircleContainer: {
    width: 98,
    height: 98,
    borderRadius: 28,
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.14)",
  },
  brandTitle: {
    fontFamily: FONTS.displayBold,
    fontSize: 30,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.7,
    marginTop: 18,
  },
  tagline: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 13,
    fontWeight: "500",
    color: "#94A3B8",
    marginTop: 6,
    letterSpacing: 0.1,
  },
  progressTrack: {
    width: 84,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    marginTop: 26,
    overflow: "hidden",
  },
  progressBar: {
    width: "100%",
    height: "100%",
    backgroundColor: "#38BDF8",
    borderRadius: 2,
  },
  footer: {
    alignItems: "center",
  },
  footerText: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 12,
    fontWeight: "500",
    color: "#64748B",
    letterSpacing: 0.2,
  },
});
