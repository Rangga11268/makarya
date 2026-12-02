import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StatusBar,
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
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Building2,
  GraduationCap,
  ArrowLeft,
  Check,
} from "lucide-react-native";
import { PebbleButton } from "../../components/ui/PebbleButton";
import { SelectWithOther } from "../../components/ui/SelectWithOther";
import { INDUSTRI_OPTIONS, KOTA_OPTIONS } from "../../constants/formOptions";
import { GoogleIcon } from "../../components/icons/GoogleIcon";
import { useResponsiveLayout } from "../../hooks/useResponsiveLayout";

const STATUSBAR_OFFSET =
  Platform.OS === "android" ? (StatusBar.currentHeight || 28) + 14 : 14;

export function RegisterScreen({ route, navigation }) {
  const { authContainerStyle } = useResponsiveLayout();
  const insets = useSafeAreaInsets();
  const initialRole = route.params?.role || "MAHASISWA";
  const [role, setRole] = useState(initialRole);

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

  const [fullName, setFullName] = useState("");
  const [nim, setNim] = useState("");
  const [namaUsaha, setNamaUsaha] = useState("");
  const [bidangIndustri, setBidangIndustri] = useState("F&B / Kuliner");
  const [kota, setKota] = useState("Jakarta Selatan");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(true);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const { registerUmkm, registerMhs, loginWithGoogle } = useAuthStore();
  const { showToast } = useToastStore();

  const handleGoogleRegister = async () => {
    try {
      setGoogleLoading(true);
      const targetRole = role === "MAHASISWA" ? "MHS" : "UMKM";
      const googleUser = await initiateGoogleSignIn({
        preferredEmail: email.trim() || undefined,
        role: targetRole,
      });

      if (targetRole === "MHS") {
        const cleanEmail = (googleUser.email || "").trim().toLowerCase();
        if (!cleanEmail.endsWith(".ac.id") && !cleanEmail.endsWith(".edu")) {
          showToast(
            `Pendaftaran Mahasiswa wajib menggunakan email kampus (.ac.id / .edu). Akun yang dipilih (${googleUser.email}) bukan email kampus.`,
            "danger",
          );
          return;
        }
      }

      await loginWithGoogle({
        email: googleUser.email,
        name: fullName.trim() || namaUsaha.trim() || googleUser.name,
        photo_url: googleUser.photo_url || googleUser.avatarUrl,
        role: targetRole,
      });
      showToast("Berhasil mendaftar dengan Google!", "success");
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
          "Gagal mendaftar dengan Google",
        "danger",
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  useEffect(() => {
    if (route.params?.role) {
      setRole(route.params.role);
    }
  }, [route.params?.role]);

  const handleRegister = async () => {
    if (!agreeTerms) {
      showToast("Anda wajib menyetujui syarat & ketentuan layanan", "danger");
      return;
    }

    if (!email.trim() || !password.trim() || !confirmPassword.trim()) {
      showToast("Email dan kata sandi wajib diisi", "danger");
      return;
    }

    if (password !== confirmPassword) {
      showToast("Konfirmasi kata sandi tidak cocok", "danger");
      return;
    }

    if (role === "UMKM") {
      const name = namaUsaha.trim() || fullName.trim();
      if (!name) {
        showToast("Nama usaha / nama lengkap wajib diisi", "danger");
        return;
      }

      try {
        setLoading(true);
        await registerUmkm({
          nama_usaha: name,
          bidang_industri: bidangIndustri,
          kota: kota.trim() || "Jakarta Selatan",
          no_kontak: "081234567890",
          email: email.trim(),
          password,
        });

        showToast("Kode OTP berhasil dikirimkan!", "success");
        navigation.navigate("Verification", {
          email: email.trim(),
          role: "CLIENT_UMKM",
        });
      } catch (err) {
        showToast(
          err.response?.data?.detail ||
            "Pendaftaran gagal. Periksa kembali data.",
          "danger",
        );
      } finally {
        setLoading(false);
      }
    } else {
      if (!fullName.trim()) {
        showToast("Nama lengkap wajib diisi", "danger");
        return;
      }

      const lowerEmail = email.trim().toLowerCase();
      if (!lowerEmail.endsWith(".ac.id") && !lowerEmail.endsWith(".edu")) {
        showToast(
          "Email mahasiswa wajib berakhiran .ac.id atau .edu",
          "danger",
        );
        return;
      }

      try {
        setLoading(true);
        await registerMhs({
          nama_lengkap: fullName.trim(),
          nim: nim.trim() || "2021001",
          prodi_id: 1,
          email: email.trim(),
          password,
        });

        showToast("Kode OTP berhasil dikirimkan!", "success");
        navigation.navigate("Verification", {
          email: email.trim(),
          role: "MAHASISWA",
        });
      } catch (err) {
        showToast(
          err.response?.data?.detail ||
            "Pendaftaran gagal. Periksa kembali data.",
          "danger",
        );
      } finally {
        setLoading(false);
      }
    }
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
        style={{
          flex: 1,
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
        }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={[
              styles.scrollContent,
              authContainerStyle,
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Top Bar: Logo & Back Button */}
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

            {/* Header Text (Clean, No Capsules) */}
            <Animated.View
              style={[
                styles.headerBlock,
                {
                  opacity: headerOpacity,
                  transform: [{ translateY: headerY }],
                },
              ]}
            >
              <Text style={styles.titleText}>
                {role === "UMKM"
                  ? "Daftar Akun UMKM"
                  : "Daftar Akun Mahasiswa"}
              </Text>
              <Text style={styles.subtitleText}>
                {role === "UMKM"
                  ? "Pasang kebutuhan proyek bisnis dan rekrut talenta kampus."
                  : "Gunakan email kampus .ac.id untuk mulai mengerjakan proyek."}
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
              {/* Full Name / Nama Usaha */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>
                  {role === "UMKM" ? "Nama Usaha / Klien *" : "Nama Lengkap *"}
                </Text>
                <View style={styles.inputWrapper}>
                  {role === "UMKM" ? (
                    <Building2
                      size={18}
                      color="#94A3B8"
                      style={styles.inputLeftIcon}
                    />
                  ) : (
                    <User
                      size={18}
                      color="#94A3B8"
                      style={styles.inputLeftIcon}
                    />
                  )}
                  <TextInput
                    value={role === "UMKM" ? namaUsaha : fullName}
                    onChangeText={role === "UMKM" ? setNamaUsaha : setFullName}
                    placeholder={
                      role === "UMKM"
                        ? "Contoh: Kopi Nusantara"
                        : "Contoh: Budi Santoso"
                    }
                    placeholderTextColor="#94A3B8"
                    style={styles.textInput}
                  />
                </View>
              </View>

              {/* UMKM Extra Fields */}
              {role === "UMKM" && (
                <>
                  <SelectWithOther
                    label="Bidang Industri Usaha *"
                    title="Pilih Bidang Industri"
                    options={INDUSTRI_OPTIONS}
                    value={bidangIndustri}
                    onChangeText={setBidangIndustri}
                    placeholder="Pilih Bidang Industri"
                    otherPlaceholder="Ketik bidang industri usaha..."
                  />
                  <SelectWithOther
                    label="Kota / Lokasi Operasional *"
                    title="Pilih Kota"
                    options={KOTA_OPTIONS}
                    value={kota}
                    onChangeText={setKota}
                    placeholder="Pilih Kota Operasional"
                    otherPlaceholder="Ketik nama kota..."
                    otherLabel="Kota Lainnya (Ketik Manual)"
                  />
                </>
              )}

              {/* NIM (for Mahasiswa) */}
              {role === "MAHASISWA" && (
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>NIM Kampus *</Text>
                  <View style={styles.inputWrapper}>
                    <GraduationCap
                      size={18}
                      color="#94A3B8"
                      style={styles.inputLeftIcon}
                    />
                    <TextInput
                      value={nim}
                      onChangeText={setNim}
                      placeholder="Contoh: 202100123"
                      placeholderTextColor="#94A3B8"
                      keyboardType="numeric"
                      style={styles.textInput}
                    />
                  </View>
                </View>
              )}

              {/* Email Field */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email *</Text>
                <View style={styles.inputWrapper}>
                  <Mail
                    size={18}
                    color="#94A3B8"
                    style={styles.inputLeftIcon}
                  />
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    placeholder={
                      role === "MAHASISWA"
                        ? "nama@kampus.ac.id"
                        : "email@example.com"
                    }
                    placeholderTextColor="#94A3B8"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    style={styles.textInput}
                  />
                </View>
                {role === "MAHASISWA" && (
                  <Text style={styles.inputHelperText}>
                    Wajib gunakan email kampus (.ac.id / .edu)
                  </Text>
                )}
              </View>

              {/* Password Field */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Password *</Text>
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

              {/* Confirm Password Field */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Confirm password *</Text>
                <View style={styles.inputWrapper}>
                  <Lock
                    size={18}
                    color="#94A3B8"
                    style={styles.inputLeftIcon}
                  />
                  <TextInput
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="••••••••"
                    placeholderTextColor="#94A3B8"
                    secureTextEntry={!showConfirmPassword}
                    style={styles.textInput}
                  />
                  <TouchableOpacity
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={styles.eyeBtn}
                    activeOpacity={0.7}
                  >
                    {showConfirmPassword ? (
                      <Eye size={18} color="#64748B" />
                    ) : (
                      <EyeOff size={18} color="#94A3B8" />
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              {/* Terms Checkbox */}
              <TouchableOpacity
                style={styles.termsRow}
                onPress={() => setAgreeTerms(!agreeTerms)}
                activeOpacity={0.7}
              >
                <View
                  style={[styles.checkbox, agreeTerms && styles.checkboxActive]}
                >
                  {agreeTerms && (
                    <Check size={12} color="#FFFFFF" strokeWidth={3} />
                  )}
                </View>
                <Text style={styles.termsLabelText}>
                  I agree with the terms and conditions
                </Text>
              </TouchableOpacity>

              {/* Create account button (3D Glossy Pebble) */}
              <PebbleButton
                variant="sapphire"
                size="lg"
                title={loading ? "Mendaftarkan..." : "Daftar Sekarang"}
                onPress={handleRegister}
                loading={loading}
                style={{ marginTop: 8 }}
              />

              {/* Divider */}
              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>Atau</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Google Sign Up Button (Pearl Glossy Pebble) */}
              <PebbleButton
                variant="pearl"
                size="lg"
                label={
                  googleLoading ? "Menghubungkan..." : "Daftar dengan Google"
                }
                icon={GoogleIcon}
                onPress={handleGoogleRegister}
                loading={googleLoading}
              />
              </View>
            </Animated.View>

            {/* Bottom Footer Link */}
            <View style={styles.footerBlock}>
              <Text style={styles.footerText}>
                Sudah punya akun?{" "}
                <Text
                  style={styles.footerLink}
                  onPress={() => navigation.navigate("Login")}
                >
                  Masuk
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
    paddingBottom: 36,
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
    gap: 14,
  },
  inputGroup: {
    gap: 5,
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
  inputHelperText: {
    fontFamily: FONTS.bodyRegular,
    fontSize: 11,
    color: "#0F172A",
    marginTop: 2,
  },
  eyeBtn: {
    padding: 6,
  },

  // Terms Checkbox
  termsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 2,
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
  termsLabelText: {
    fontFamily: FONTS.bodyRegular,
    fontSize: 12,
    color: "#475569",
  },

  // Button (Modern iOS/Stripe Style)
  createBtn: {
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
  createBtnText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: -0.2,
  },

  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginVertical: 10,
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
