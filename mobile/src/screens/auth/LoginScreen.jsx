import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StatusBar,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Image,
  Animated,
  Easing,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FONTS } from "../../theme/fonts";
import { useAuthStore } from "../../store/authStore";
import { useToastStore } from "../../store/toastStore";
import { initiateGoogleSignIn } from "../../services/googleAuth";
import { Mail, Lock, Eye, EyeOff, ArrowLeft, Check } from "lucide-react-native";
import Svg, { Defs, RadialGradient, Stop, Rect } from "react-native-svg";
import { PebbleButton } from "../../components/ui/PebbleButton";
import { GoogleIcon } from "../../components/icons/GoogleIcon";

import { useResponsiveLayout } from "../../hooks/useResponsiveLayout";

const STATUSBAR_OFFSET =
  Platform.OS === "android" ? (StatusBar.currentHeight || 28) + 14 : 14;

export function LoginScreen({ navigation }) {
  const { width, height, authContainerStyle } = useResponsiveLayout();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const { login, loginWithGoogle } = useAuthStore();
  const { showToast } = useToastStore();

  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerY = useRef(new Animated.Value(-12)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardY = useRef(new Animated.Value(22)).current;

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
        Animated.timing(cardOpacity, {
          toValue: 1,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(cardY, {
          toValue: 0,
          friction: 8,
          tension: 48,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      showToast("Email dan kata sandi wajib diisi", "danger");
      return;
    }

    try {
      setLoading(true);
      const loggedUser = await login(email.trim(), password);
      if (loggedUser?.role === "ADMIN") {
        useAuthStore.getState().logout();
        showToast(
          "Akun Administrator hanya dapat diakses melalui portal web.",
          "danger",
        );
        return;
      }
      showToast("Selamat datang kembali!", "success");
    } catch (err) {
      const isNetworkError =
        !err.response ||
        err.message === "Network Error" ||
        err.code === "ERR_NETWORK";
      const errorMsg = isNetworkError
        ? "Koneksi backend terputus. Pastikan server aktif."
        : err.response?.data?.detail || "Email atau password tidak sesuai.";
      showToast(errorMsg, "danger");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setGoogleLoading(true);
      const googleUser = await initiateGoogleSignIn({
        preferredEmail: email.trim() || undefined,
        role: "UMKM",
      });

      const cleanEmail = (googleUser.email || "").trim().toLowerCase();
      const isCampusEmail =
        cleanEmail.endsWith(".ac.id") || cleanEmail.endsWith(".edu");
      const targetRole = isCampusEmail ? "MHS" : "UMKM";

      await loginWithGoogle({
        email: googleUser.email,
        name: googleUser.name,
        photo_url: googleUser.photo_url || googleUser.avatarUrl,
        role: targetRole,
      });
      showToast("Berhasil masuk dengan Google!", "success");
    } catch (err) {
      if (
        err.message?.includes("dibatalkan") ||
        err.message?.includes("cancel") ||
        err.message?.includes("dismiss")
      ) {
        return;
      }
      showToast(
        err.response?.data?.detail ||
          err.message ||
          "Gagal masuk dengan Google",
        "danger",
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      {/* Deep Midnight Navy Brand Header Backdrop with subtle architectural arcs */}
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
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={[styles.scrollContent, authContainerStyle]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Top Bar with High-Contrast Logo Badge & Back */}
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

              {navigation?.canGoBack && navigation.canGoBack() && (
                <TouchableOpacity
                  style={styles.backBtn}
                  onPress={() => navigation.goBack()}
                  activeOpacity={0.7}
                >
                  <ArrowLeft size={18} color="#FFFFFF" />
                </TouchableOpacity>
              )}
            </Animated.View>

            {/* Header Text */}
            <Animated.View
              style={[
                styles.headerBlock,
                {
                  opacity: headerOpacity,
                  transform: [{ translateY: headerY }],
                },
              ]}
            >
              <Text style={styles.titleText}>Masuk ke Akun</Text>
              <Text style={styles.subtitleText}>
                Kelola proyek, proposal, dan transaksi escrow dengan aman.
              </Text>
              <View style={styles.headerAccentLine} />
            </Animated.View>

            {/* Elevated Form Card */}
            <Animated.View
              style={[
                styles.formCard,
                {
                  opacity: cardOpacity,
                  transform: [{ translateY: cardY }],
                },
              ]}
            >
              <View style={styles.formBlock}>
              {/* Email Field */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email</Text>
                <View style={styles.inputWrapper}>
                  <Mail
                    size={18}
                    color="#94A3B8"
                    style={styles.inputLeftIcon}
                  />
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    placeholder="nama@email.com"
                    placeholderTextColor="#94A3B8"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    style={styles.textInput}
                  />
                </View>
              </View>

              {/* Password Field */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Password</Text>
                <View style={styles.inputWrapper}>
                  <Lock
                    size={18}
                    color="#94A3B8"
                    style={styles.inputLeftIcon}
                  />
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder="••••••••"
                    placeholderTextColor="#94A3B8"
                    secureTextEntry={!showPassword}
                    style={styles.textInput}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeBtn}
                    activeOpacity={0.7}
                  >
                    {showPassword ? (
                      <Eye size={18} color="#64748B" />
                    ) : (
                      <EyeOff size={18} color="#94A3B8" />
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              {/* Remember me & Forgot password row */}
              <View style={styles.optionsRow}>
                <TouchableOpacity
                  style={styles.rememberMeRow}
                  onPress={() => setRememberMe(!rememberMe)}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.checkbox,
                      rememberMe && styles.checkboxActive,
                    ]}
                  >
                    {rememberMe && (
                      <Check size={12} color="#FFFFFF" strokeWidth={3} />
                    )}
                  </View>
                  <Text style={styles.rememberMeText}>Ingat saya</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => navigation.navigate("ForgotPassword")}
                  activeOpacity={0.7}
                >
                  <Text style={styles.forgotPasswordText}>
                    Lupa password?
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Sign in Button (3D Glossy Pebble) */}
              <PebbleButton
                variant="sapphire"
                size="lg"
                title={loading ? "Memproses..." : "Masuk"}
                onPress={handleLogin}
                loading={loading}
                style={{ marginTop: 6 }}
              />

              {/* Divider */}
              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>Atau</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Google Sign In Button (Pearl Glossy Pebble) */}
              <PebbleButton
                variant="pearl"
                size="lg"
                label={
                  googleLoading ? "Menghubungkan..." : "Lanjutkan dengan Google"
                }
                icon={GoogleIcon}
                onPress={handleGoogleLogin}
                loading={googleLoading}
              />
            </View>
            </Animated.View>

            {/* Bottom Footer Link */}
            <View style={styles.footerBlock}>
              <Text style={styles.footerText}>
                Belum punya akun?{" "}
                <Text
                  style={styles.footerLink}
                  onPress={() => navigation.navigate("RoleSelection")}
                >
                  Daftar sekarang
                </Text>
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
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
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 32,
    flexGrow: 1,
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

  // Header Block
  headerBlock: {
    marginBottom: 22,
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

  // Elevated Form Card
  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 26,
    padding: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 18,
    elevation: 2,
  },

  // Form Fields
  formBlock: {
    gap: 15,
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontFamily: FONTS.bodyBold,
    fontSize: 12,
    fontWeight: "600",
    color: "#0F172A",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 18,
    borderWidth: 1.2,
    borderColor: "#E2E8F0",
    paddingHorizontal: 14,
    height: 52,
  },
  inputLeftIcon: {
    marginRight: 10,
  },
  textInput: {
    flex: 1,
    fontFamily: FONTS.bodyRegular,
    fontSize: 14,
    color: "#0F172A",
    height: "100%",
  },
  eyeBtn: {
    padding: 6,
  },

  // Options (Remember me & Forgot password)
  optionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 2,
  },
  rememberMeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  checkboxActive: {
    backgroundColor: "#0F172A",
    borderColor: "#0F172A",
  },
  rememberMeText: {
    fontFamily: FONTS.bodyRegular,
    fontSize: 12,
    color: "#475569",
  },
  forgotPasswordText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 12,
    fontWeight: "600",
    color: "#0F172A",
  },

  // Buttons (Modern iOS/Stripe Style)
  signInBtn: {
    backgroundColor: "#0F172A",
    height: 54,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 4,
  },
  signInBtnText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: -0.2,
  },

  // Divider
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginVertical: 4,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E2E8F0",
  },
  dividerText: {
    fontFamily: FONTS.bodyRegular,
    fontSize: 11,
    color: "#94A3B8",
  },

  // Google (Modern Secondary Style)
  googleBtn: {
    backgroundColor: "#FFFFFF",
    height: 54,
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  googleBtnText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 14,
    fontWeight: "600",
    color: "#0F172A",
    letterSpacing: -0.1,
  },

  // Footer
  footerBlock: {
    alignItems: "center",
    marginTop: 24,
  },
  footerText: {
    fontFamily: FONTS.bodyRegular,
    fontSize: 13,
    color: "#64748B",
  },
  footerLink: {
    fontFamily: FONTS.bodyBold,
    fontWeight: "700",
    color: "#0F172A",
  },
});
