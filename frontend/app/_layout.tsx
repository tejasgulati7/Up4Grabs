import React from "react";
import { Stack, usePathname, useRouter } from "expo-router";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import useThemeColor from "./hooks/use-theme-color";
import { AuthProvider } from "../lib/auth-context";
import { ThemeProvider } from "../lib/theme-context";

const TABS = [
  {
    key: "explore",
    label: "Explore",
    href: "/",
    iconName: "search-outline",
    activeIconName: "search",
  },
  {
    key: "watchlist",
    label: "Watchlist",
    href: "/watchlist",
    iconName: "heart-outline",
    activeIconName: "heart",
  },
  {
    key: "post",
    label: "Post",
    href: "/post/post-screen-one",
    iconName: "add-circle-outline",
    activeIconName: "add-circle",
  },
  {
    key: "messages",
    label: "Messages",
    href: "/messages",
    iconName: "chatbubble-outline",
    activeIconName: "chatbubble",
  },
  {
    key: "profile",
    label: "Profile",
    href: "/profile",
    iconName: "person-outline",
    activeIconName: "person",
  },
];

function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const bgColor = useThemeColor({ light: "#ffffff", dark: "#000000" }, "background");
  const borderColor = useThemeColor(
    { light: "#e5e7eb", dark: "#374151" },
    "background"
  );
  const textColor = useThemeColor({ light: "#6b7280", dark: "#9ca3af" }, "text");
  const activeColor = useThemeColor(
    { light: "#2563eb", dark: "#60a5fa" },
    "text"
  );

  if (
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname?.startsWith("/listing/")
  )
    return null;

  return (
    <View
      style={[
        styles.containerWrapper,
        {
          backgroundColor: bgColor,
          borderTopColor: borderColor,
          borderTopWidth: 1,
          height: 70 + insets.bottom, // Height includes safe area
        },
      ]}
    >
      <View style={[styles.container, { height: 70 }]}>
        {TABS.map((tab) => {
          const active =
            pathname === tab.href || (tab.href === "/" && pathname === "");
          return (
            <TouchableOpacity
              key={tab.key}
              style={styles.tab}
              activeOpacity={0.8}
              onPress={() => router.replace(tab.href as any)}
            >
              <Ionicons
                name={(active ? tab.activeIconName : tab.iconName) as any}
                size={20}
                color={active ? activeColor : textColor}
                style={styles.icon}
              />
              <Text
                style={[
                  styles.label,
                  { color: active ? activeColor : textColor },
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

function AppContent() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const showNav =
    pathname !== "/login" &&
    pathname !== "/signup" &&
    !pathname?.startsWith("/listing/");

  // Match the actual tab bar height (content + safe area) so there's no extra gap
  const TAB_BAR_HEIGHT = 70 + insets.bottom;

  const rootBg = useThemeColor({ light: "#ffffff", dark: "#000000" }, "background");

  React.useEffect(() => {
    if (Platform.OS !== "web") return;

    const routeTitles: Record<string, string> = {
      "/": "Explore - Up4Grabs",
      "/watchlist": "Watchlist - Up4Grabs",
      "/post/post-screen-one": "Post Item - Up4Grabs",
      "/messages": "Messages - Up4Grabs",
      "/profile": "Profile - Up4Grabs",
      "/login": "Login - Up4Grabs",
      "/signup": "Sign Up - Up4Grabs",
    };

    let title = routeTitles[pathname] ?? "Up4Grabs";
    if (pathname.startsWith("/listing/")) {
      title = "Listing - Up4Grabs";
    }

    if (typeof document !== "undefined") {
      document.title = title;
    }
  }, [pathname]);

  return (
    <AuthProvider>
      <React.Fragment>
        <View
          style={{
            flex: 1,
            backgroundColor: rootBg,
            paddingBottom: showNav ? TAB_BAR_HEIGHT : 0,
          }}
        >
          <Stack screenOptions={{ headerShown: false }} />
        </View>
        <BottomNav />
      </React.Fragment>
    </AuthProvider>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  containerWrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
    elevation: 8,
    // Shadow for iOS
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  container: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    // height is set via style prop
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
  },
  icon: {
    marginBottom: 4,
  },
  label: {
    fontSize: 10,
    fontWeight: "500",
  },
});
