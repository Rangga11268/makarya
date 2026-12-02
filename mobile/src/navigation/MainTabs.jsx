import React, { useEffect } from "react";
import { StyleSheet, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FONTS } from "../theme/fonts";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { HomeScreen } from "../screens/home/HomeScreen";
import { ProjectListScreen } from "../screens/projects/ProjectListScreen";
import { TalentListScreen } from "../screens/talents/TalentListScreen";
import { TrackerScreen } from "../screens/tracker/TrackerScreen";
import { WalletScreen } from "../screens/wallet/WalletScreen";
import { ProfileScreen } from "../screens/profile/ProfileScreen";
import { useAuthStore } from "../store/authStore";
import { useNotificationStore } from "../store/notificationStore";
import {
  HomeTabIcon,
  ExploreTabIcon,
  WorkspaceTabIcon,
  WalletTabIcon,
  ProfileTabIcon,
} from "../components/icons/TabIcons";

import { useResponsiveLayout } from "../hooks/useResponsiveLayout";
import { isMahasiswaRole } from "../utils/authRoles";

const Tab = createBottomTabNavigator();

export function MainTabs() {
  const { user } = useAuthStore();
  const { fetchNotifications } = useNotificationStore();
  const insets = useSafeAreaInsets();

  const { width, isCompact, isTablet, isLandscape, isLandscapePhone } =
    useResponsiveLayout();

  const isMahasiswa =
    isMahasiswaRole(user?.role) ||
    (user?.email && user.email.includes(".ac.id")) ||
    user?.email === "darell@ubsi.ac.id";

  // Polling ringan untuk notifikasi realtime
  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(() => {
      fetchNotifications();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const bottomInset = Math.max(insets?.bottom || 0, Platform.OS === "ios" ? 16 : 6);
  const barHeight = (isLandscapePhone ? 50 : 56) + bottomInset;
  const horizontalInset =
    isTablet || isLandscape ? Math.max(16, (width - 600) / 2) : 0;

  const dynamicTabBarStyle = [
    styles.tabBar,
    {
      height: barHeight,
      paddingBottom: bottomInset,
      left: horizontalInset,
      right: horizontalInset,
      ...(isTablet || isLandscape
        ? { borderRadius: 24, bottom: 10, borderWidth: 1 }
        : {}),
    },
  ];

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarAllowFontScaling: false,
        tabBarStyle: dynamicTabBarStyle,
        tabBarActiveTintColor: "#2563EB",
        tabBarInactiveTintColor: "#94A3B8",
        tabBarLabelStyle: [
          styles.tabLabel,
          { fontSize: isCompact ? 10 : 11 },
        ],
        tabBarItemStyle: styles.tabItem,
      }}
    >
      {/* 1. Beranda */}
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          tabBarLabel: "Beranda",
          tabBarIcon: ({ focused }) => (
            <HomeTabIcon focused={focused} size={21} />
          ),
        }}
      />

      {/* 2. Eksplor: Projects for Mahasiswa, Talenta Mahasiswa for Client/UMKM */}
      <Tab.Screen
        name="ProjectsTab"
        component={isMahasiswa ? ProjectListScreen : TalentListScreen}
        options={{
          tabBarLabel: "Eksplor",
          tabBarIcon: ({ focused }) => (
            <ExploreTabIcon focused={focused} size={21} />
          ),
        }}
      />

      {/* 3. Ruang Kerja */}
      <Tab.Screen
        name="TrackerTab"
        component={TrackerScreen}
        options={{
          tabBarLabel: "Kerja",
          tabBarIcon: ({ focused }) => (
            <WorkspaceTabIcon focused={focused} size={21} />
          ),
        }}
      />

      {/* 4. Dompet Escrow */}
      <Tab.Screen
        name="WalletTab"
        component={WalletScreen}
        options={{
          tabBarLabel: "Dompet",
          tabBarIcon: ({ focused }) => (
            <WalletTabIcon focused={focused} size={21} />
          ),
        }}
      />

      {/* 5. Profil */}
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          tabBarLabel: "Profil",
          tabBarIcon: ({ focused }) => (
            <ProfileTabIcon focused={focused} size={21} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor:
      Platform.OS === "android" ? "#FFFFFF" : "rgba(255, 255, 255, 0.96)",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    borderColor: "#E2E8F0",
    paddingTop: 6,
    elevation: 6,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
  },
  tabItem: {
    paddingVertical: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  tabLabel: {
    fontFamily: FONTS.bodyMedium,
    fontWeight: "600",
    marginTop: 2,
    letterSpacing: -0.1,
  },
});
