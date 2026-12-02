import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Image,
  Animated,
  Easing,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FONTS } from "../../theme/fonts";
import { ArrowLeft, CheckCircle2, Users } from "lucide-react-native";
import { ProjectBriefVectorIcon } from "../../components/icons/CategoryIcons";
import { PebbleButton } from "../../components/ui/PebbleButton";
import { useResponsiveLayout } from "../../hooks/useResponsiveLayout";

export function RoleSelectionScreen({ navigation }) {
  const { authContainerStyle } = useResponsiveLayout();
  const insets = useSafeAreaInsets();
  const [selectedRole, setSelectedRole] = useState("MAHASISWA");

  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerY = useRef(new Animated.Value(-12)).current;
  const bodyOpacity = useRef(new Animated.Value(0)).current;
  const bodyY = useRef(new Animated.Value(22)).current;

  useEffect(() => {
    Animated.stagger(90, [
      Animated.parallel([
        Animated.timing(headerOpacity, {
          toValue: 1,
          duration: 360,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(headerY, {
          toValue: 0,
          duration: 380,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(bodyOpacity, {
          toValue: 1,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(bodyY, {
          toValue: 0,
          friction: 8,
          tension: 48,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  const handleContinue = () => {
    navigation.navigate("Register", { role: selectedRole });
  };

  return (
    <View style={styles.container}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      {/* Deep Midnight Navy Brand Header Backdrop */}
      <View style={styles.heroBackdrop} pointerEvents="none">
        <View style={styles.heroArcOuter} />
        <View style={styles.heroArcInner} />
      </View>

      <View
        style={[
          styles.safeArea,
          { paddingTop: insets.top, paddingBottom: insets.bottom },
        ]}
      >
        <View style={[styles.content, authContainerStyle]}>
          {/* Top Bar */}
          <Animated.View
            style={[
              styles.topBar,
              {
                opacity: headerOpacity,
                transform: [{ translateY: headerY }],
              },
            ]}
          >
            <View style={styles.logoRow}>
              <View style={styles.logoBadge}>
                <Image
                  source={require("../../../assets/logo-icon.webp")}
                  style={styles.logoImage}
                  resizeMode="contain"
                />
              </View>
              <Text style={styles.logoText}>Makarya</Text>
            </View>

            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <ArrowLeft size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </Animated.View>

          {/* Headline */}
          <Animated.View
            style={[
              styles.headerTextBlock,
              {
                opacity: headerOpacity,
                transform: [{ translateY: headerY }],
              },
            ]}
          >
            <Text style={styles.titleText}>Pilih Tujuan Anda</Text>
            <Text style={styles.subtitleText}>
              Tentukan peran Anda di ekosistem Makarya untuk pengalaman yang
              paling relevan.
            </Text>
            <View style={styles.headerAccentLine} />
          </Animated.View>

          {/* 2 Choice Cards (Full-Width Stacked, Balanced Layout) */}
          <Animated.View
            style={[
              styles.cardsWrap,
              {
                opacity: bodyOpacity,
                transform: [{ translateY: bodyY }],
              },
            ]}
          >
            <View style={styles.cardsColumn}>
              {/* Card 1: Mahasiswa */}
              <TouchableOpacity
                style={[
                  styles.roleCard,
                  selectedRole === "MAHASISWA" && styles.roleCardActive,
                ]}
                onPress={() => setSelectedRole("MAHASISWA")}
                activeOpacity={0.85}
              >
                <View style={styles.cardHeaderRow}>
                  <View
                    style={[
                      styles.cardIconBox,
                      selectedRole === "MAHASISWA" && styles.cardIconBoxActive,
                    ]}
                  >
                    <ProjectBriefVectorIcon
                      size={22}
                      color={selectedRole === "MAHASISWA" ? "#2563EB" : "#64748B"}
                    />
                  </View>
                  <View style={styles.cardTitleGroup}>
                    <Text style={styles.cardKicker}>Mahasiswa</Text>
                    <Text style={styles.cardTitle}>Cari Proyek</Text>
                  </View>
                  {selectedRole === "MAHASISWA" && (
                    <CheckCircle2 size={20} color="#2563EB" />
                  )}
                </View>

                <Text style={styles.cardSub}>
                  Kerjakan proyek UMKM lokal, bangun portofolio resmi, dan raih
                  honor terjamin.
                </Text>

                <View style={styles.cardDivider} />
                <Text style={styles.cardMeta}>
                  Verifikasi email kampus .ac.id • Honor cair otomatis via Escrow
                </Text>
              </TouchableOpacity>

              {/* Card 2: UMKM */}
              <TouchableOpacity
                style={[
                  styles.roleCard,
                  selectedRole === "UMKM" && styles.roleCardActive,
                ]}
                onPress={() => setSelectedRole("UMKM")}
                activeOpacity={0.85}
              >
                <View style={styles.cardHeaderRow}>
                  <View
                    style={[
                      styles.cardIconBox,
                      selectedRole === "UMKM" && styles.cardIconBoxActive,
                    ]}
                  >
                    <Users
                      size={22}
                      color={selectedRole === "UMKM" ? "#2563EB" : "#64748B"}
                    />
                  </View>
                  <View style={styles.cardTitleGroup}>
                    <Text style={styles.cardKicker}>Klien UMKM</Text>
                    <Text style={styles.cardTitle}>Rekrut Talenta</Text>
                  </View>
                  {selectedRole === "UMKM" && (
                    <CheckCircle2 size={20} color="#2563EB" />
                  )}
                </View>

                <Text style={styles.cardSub}>
                  Pasang kebutuhan proyek bisnis dan temukan mahasiswa
                  terverifikasi.
                </Text>

                <View style={styles.cardDivider} />
                <Text style={styles.cardMeta}>
                  Proyek mikro maks. Rp 2 juta • Dana aman di Rekening Bersama
                </Text>
              </TouchableOpacity>
            </View>

            {/* Continue Button */}
            <View style={styles.bottomBar}>
              <PebbleButton
                variant="sapphire"
                size="lg"
                title="Lanjutkan"
                onPress={handleContinue}
              />
            </View>
          </Animated.View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F1F5F9",
  },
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
  heroArcOuter: {
    position: "absolute",
    top: -65,
    right: -45,
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 1,
    borderColor: "rgba(59, 130, 246, 0.22)",
    backgroundColor: "rgba(37, 99, 235, 0.08)",
  },
  heroArcInner: {
    position: "absolute",
    top: -25,
    right: -5,
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 1,
    borderColor: "rgba(96, 165, 250, 0.2)",
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 28,
  },

  // Top Bar
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
    marginBottom: 24,
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoBadge: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  logoImage: {
    width: 26,
    height: 26,
    borderRadius: 6,
  },
  logoText: {
    fontFamily: FONTS.displayBold,
    fontSize: 22,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.5,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },

  // Header Text
  headerTextBlock: {
    marginBottom: 26,
  },
  titleText: {
    fontFamily: FONTS.displayBold,
    fontSize: 27,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  subtitleText: {
    fontFamily: FONTS.bodyRegular,
    fontSize: 13.5,
    color: "#CBD5E1",
    lineHeight: 20,
  },
  headerAccentLine: {
    width: 36,
    height: 3,
    borderRadius: 2,
    backgroundColor: "#3B82F6",
    marginTop: 12,
  },

  // Cards Section
  cardsWrap: {
    flex: 1,
    justifyContent: "space-between",
  },
  cardsColumn: {
    gap: 14,
  },
  roleCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 18,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 2,
  },
  roleCardActive: {
    borderColor: "#2563EB",
    borderWidth: 2,
    backgroundColor: "#FFFFFF",
    shadowColor: "#2563EB",
    shadowOpacity: 0.14,
    shadowRadius: 18,
    elevation: 4,
  },
  cardHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
  },
  cardTitleGroup: {
    flex: 1,
  },
  cardIconBox: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  cardIconBoxActive: {
    backgroundColor: "#EFF6FF",
  },
  cardKicker: {
    fontFamily: FONTS.bodyBold,
    fontSize: 11.5,
    fontWeight: "700",
    color: "#2563EB",
    marginBottom: 1,
  },
  cardTitle: {
    fontFamily: FONTS.displayBold,
    fontSize: 17,
    fontWeight: "700",
    color: "#0F172A",
  },
  cardSub: {
    fontFamily: FONTS.bodyRegular,
    fontSize: 13,
    color: "#475569",
    lineHeight: 19,
  },
  cardDivider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 12,
  },
  cardMeta: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 11.5,
    color: "#64748B",
  },
  bottomBar: {
    marginTop: 20,
  },
});
