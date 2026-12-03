import React, { useId } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from "react-native";
import Svg, { Defs, LinearGradient, Stop, Rect, Polygon } from "react-native-svg";
import { COLORS } from "../../theme/colors";
import { FONTS } from "../../theme/fonts";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";
import {
  Clock,
  Users,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
} from "lucide-react-native";
import { Avatar } from "../ui/Avatar";
import { CardSurfaceBackdrop } from "../ui/CardSurfaceBackdrop";

const getCategoryConfig = (cat) => {
  switch (cat) {
    case "DESIGN":
    case "DESAIN":
      return {
        label: "Desain Grafis",
        bg: "#EEF2FF",
        border: "#C7D2FE",
        text: "#4338CA",
        accent: "#6366F1",
      };
    case "UIUX":
      return {
        label: "UI/UX Design",
        bg: "#F5F3FF",
        border: "#DDD6FE",
        text: "#6D28D9",
        accent: "#8B5CF6",
      };
    case "PEMROGRAMAN":
      return {
        label: "Web & Coding",
        bg: "#ECFEFF",
        border: "#A5F3FC",
        text: "#0E7490",
        accent: "#06B6D4",
      };
    case "VIDEO":
      return {
        label: "Video & Reels",
        bg: "#FFF1F2",
        border: "#FECDD3",
        text: "#BE123C",
        accent: "#F43F5E",
      };
    case "COPYWRITING":
      return {
        label: "Copywriting",
        bg: "#FFFBEB",
        border: "#FDE68A",
        text: "#B45309",
        accent: "#F59E0B",
      };
    case "ADMIN_DATA":
      return {
        label: "Admin & Data",
        bg: "#ECFDF5",
        border: "#A7F3D0",
        text: "#047857",
        accent: "#10B981",
      };
    default:
      return {
        label: cat || "Proyek Digital",
        bg: "#F8FAFC",
        border: "#E2E8F0",
        text: "#475569",
        accent: "#64748B",
      };
  }
};

const getRemainingDaysInfo = (deadlineStr) => {
  if (!deadlineStr) return null;
  const deadline = new Date(deadlineStr);
  if (isNaN(deadline.getTime())) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(
    deadline.getFullYear(),
    deadline.getMonth(),
    deadline.getDate()
  );
  const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { text: "Berakhir", isUrgent: true };
  if (diffDays === 0) return { text: "Hari ini", isUrgent: true };
  if (diffDays === 1) return { text: "Sisa 1 hr", isUrgent: true };
  if (diffDays <= 3) return { text: `Sisa ${diffDays} hr`, isUrgent: true };
  if (diffDays <= 30) return { text: `Sisa ${diffDays} hr`, isUrgent: false };
  return { text: formatDate(deadlineStr), isUrgent: false };
};

export function ProjectCard({ project, onPress }) {
  const uid = useId().replace(/:/g, "");
  const isExpired =
    Boolean(
      project.deadline &&
        new Date(project.deadline) < new Date().setHours(0, 0, 0, 0)
    ) || project.status === "CANCELLED";

  const isTeam =
    project.tipe_kolaborasi === "TIM" ||
    (Array.isArray(project.slots) && project.slots.length > 1);
  const slotsCount = Array.isArray(project.slots) ? project.slots.length : 0;

  const rawClientName =
    project.umkm_nama ||
    project.umkm_profile?.nama_usaha ||
    project.client_name ||
    project.nama_usaha;
  const clientName =
    rawClientName && rawClientName.toLowerCase() !== "string"
      ? rawClientName
      : "Klien UMKM";
  const clientPhoto =
    project.umkm_profile?.url_foto_usaha ||
    project.umkm_profile?.url_foto ||
    project.umkm_foto ||
    project.url_foto;
  const clientCity = project.umkm_profile?.kota || "Indonesia";
  const deadlineInfo = getRemainingDaysInfo(project.deadline);
  const catConfig = getCategoryConfig(project.kategori);

  const rawDesc = (project.deskripsi || project.deskripsi_raw || "").replace(
    /<[^>]*>?/gm,
    ""
  );

  // Extract skills/tags cleanly
  const rawSkills =
    Array.isArray(project.skills_required) && project.skills_required.length > 0
      ? project.skills_required
      : Array.isArray(project.skills) && project.skills.length > 0
        ? project.skills
        : [];
  const displaySkills = rawSkills.slice(0, 2);
  const remainingSkillsCount = rawSkills.length > 2 ? rawSkills.length - 2 : 0;

  const scopeLabel = isTeam
    ? slotsCount > 1
      ? `Tim (${slotsCount} Slot)`
      : "Kolaborasi Tim"
    : "Individu";

  const skillNames = displaySkills.map((skill) =>
    typeof skill === "string" ? skill : skill.name || skill.nama
  );

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={onPress}
      accessibilityRole="button"
      style={[styles.cardContainer, isExpired && styles.cardExpired]}
    >
      <CardSurfaceBackdrop />
      <View
        style={[styles.leftAccentBar, { backgroundColor: catConfig.accent }]}
      />

      {/* 1. Full-Bleed Tinted Header Band with Category Gradient & Micro Motif */}
      <View style={styles.headerBand}>
        <Svg
          style={StyleSheet.absoluteFill}
          width="100%"
          height="100%"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          pointerEvents="none"
        >
          <Defs>
            <LinearGradient
              id={`pcHdr-${uid}`}
              x1="0"
              y1="0"
              x2="100"
              y2="100"
              gradientUnits="userSpaceOnUse"
            >
              <Stop offset="0%" stopColor="#F8FAFC" />
              <Stop offset="100%" stopColor={catConfig.bg} />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100" height="100" fill={`url(#pcHdr-${uid})`} />
          <Polygon
            points="72,0 100,0 100,100 84,100"
            fill={catConfig.accent}
            fillOpacity="0.09"
          />
        </Svg>

        <View style={styles.clientGroup}>
          <View style={styles.avatarWrapper}>
            <Avatar
              src={clientPhoto}
              name={clientName}
              role="UMKM"
              size={36}
              rounded={10}
            />
          </View>
          <View style={styles.clientMetaCol}>
            <View style={styles.clientNameRow}>
              <Text style={styles.clientName} numberOfLines={1}>
                {clientName}
              </Text>
              <CheckCircle2
                size={13}
                color="#2563EB"
                fill="#2563EB"
                stroke="#FFFFFF"
                strokeWidth={2}
                style={styles.verifiedIcon}
              />
            </View>
            <Text style={styles.clientSubMeta} numberOfLines={1}>
              {clientCity} · Mitra Terverifikasi
            </Text>
          </View>
        </View>

        <Text style={[styles.categoryLabelText, { color: catConfig.text }]}>
          {catConfig.label}
        </Text>
      </View>

      {/* 2. Fixed-Height Card Content Body */}
      <View style={styles.cardBody}>
        <View style={styles.textContentBlock}>
          <Text style={styles.projectTitle} numberOfLines={2}>
            {project.judul}
          </Text>
          {rawDesc ? (
            <Text style={styles.descriptionSnippet} numberOfLines={2}>
              {rawDesc}
            </Text>
          ) : null}
          <Text style={styles.inlineMetaLine} numberOfLines={1}>
            {scopeLabel}
            {skillNames.length > 0 ? `  ·  ${skillNames.join("  ·  ")}` : ""}
            {remainingSkillsCount > 0 ? ` (+${remainingSkillsCount})` : ""}
          </Text>
        </View>

        {/* 3. Footer pinned at bottom */}
        <View style={styles.footerRow}>
          <View style={styles.footerLeftCol}>
            <Text style={styles.budgetAmount}>
              {formatCurrency(project.budget_max)}
            </Text>
            <View style={styles.escrowRow}>
              <ShieldCheck size={12} color="#059669" strokeWidth={2.3} />
              <Text style={styles.escrowText}>Pagu · 0% Potongan</Text>
            </View>
          </View>

          <View style={styles.footerRightCol}>
            {deadlineInfo && (
              <View style={styles.inlineStat}>
                <Clock
                  size={12}
                  color={deadlineInfo.isUrgent ? "#DC2626" : "#64748B"}
                  strokeWidth={2.1}
                />
                <Text
                  style={[
                    styles.inlineStatText,
                    deadlineInfo.isUrgent && styles.inlineStatUrgent,
                  ]}
                >
                  {deadlineInfo.text}
                </Text>
              </View>
            )}

            <View style={styles.inlineStat}>
              <Users size={12} color="#64748B" strokeWidth={2} />
              <Text style={styles.inlineStatText}>
                {project.total_pelamar || 0}
              </Text>
            </View>

            <View style={styles.detailAction}>
              <Text style={styles.detailActionText}>Detail</Text>
              <ArrowRight size={12} color="#2563EB" strokeWidth={2.3} />
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: "#FFFFFF",
    height: 248,
    borderRadius: 20,
    marginBottom: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#DCE4F0",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: Platform.OS === "android" ? 2 : 3,
  },
  leftAccentBar: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    width: 4,
    zIndex: 2,
  },
  cardExpired: {
    opacity: 0.6,
  },

  // 1. Full-Bleed Tinted Header Band
  headerBand: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 18,
    paddingRight: 15,
    paddingVertical: 11,
    backgroundColor: "#F3F7FD",
    borderBottomWidth: 1,
    borderBottomColor: "#E5ECF6",
  },
  clientGroup: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 8,
  },
  avatarWrapper: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 11,
    overflow: "hidden",
    marginRight: 9.5,
    backgroundColor: "#F8FAFC",
  },
  clientMetaCol: {
    flex: 1,
  },
  clientNameRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  clientName: {
    fontFamily: FONTS.bodyBold,
    fontSize: 13,
    fontWeight: "700",
    color: "#0F172A",
    maxWidth: "88%",
  },
  verifiedIcon: {
    marginLeft: 4,
  },
  clientSubMeta: {
    fontFamily: FONTS.bodyRegular,
    fontSize: 10.5,
    color: "#64748B",
    marginTop: 1,
  },
  categoryLabelText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 11,
    fontWeight: "700",
  },

  // 2. Body Section
  cardBody: {
    flex: 1,
    justifyContent: "space-between",
    paddingLeft: 18,
    paddingRight: 15,
    paddingTop: 11,
    paddingBottom: 13,
  },
  textContentBlock: {
    flexShrink: 1,
  },
  projectTitle: {
    fontFamily: FONTS.headingBold,
    fontSize: 15.5,
    fontWeight: "700",
    color: "#0F172A",
    lineHeight: 21,
    letterSpacing: -0.2,
    marginBottom: 4,
  },
  descriptionSnippet: {
    fontFamily: FONTS.bodyRegular,
    fontSize: 12.5,
    color: "#475569",
    lineHeight: 18,
  },
  inlineMetaLine: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 11.5,
    fontWeight: "600",
    color: "#64748B",
    marginTop: 8,
  },

  // 3. Hairline Footer (no nested box, no pill badges)
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 12,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: "#E5ECF6",
  },
  footerLeftCol: {
    justifyContent: "center",
  },
  budgetAmount: {
    fontFamily: FONTS.displayBold,
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.3,
    fontVariant: ["tabular-nums"],
  },
  escrowRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  escrowText: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 11,
    fontWeight: "600",
    color: "#059669",
  },
  footerRightCol: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingBottom: 2,
  },
  inlineStat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  inlineStatText: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 11.5,
    color: "#64748B",
    fontWeight: "600",
  },
  inlineStatUrgent: {
    color: "#DC2626",
    fontWeight: "700",
  },
  detailAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingLeft: 2,
  },
  detailActionText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 11.5,
    fontWeight: "700",
    color: "#2563EB",
  },
});
