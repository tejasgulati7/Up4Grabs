import React from "react";
import { Stack, usePathname, useRouter } from "expo-router";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from "react-native";
import useThemeColor from "./hooks/use-theme-color";
import { AuthProvider } from "../lib/auth-context";

const TABS = [
  { key: "explore", label: "Explore", href: "/", icon: "🔍" },
  { key: "watchlist", label: "Watchlist", href: "/watchlist", icon: "👀" },
  { key: "post", label: "Post", href: "/post/post-screen-one", icon: "+" },
  { key: "messages", label: "Messages", href: "/messages", icon: "💬" },
  { key: "profile", label: "Profile", href: "/profile", icon: "👤" },
];

const NAV_HEIGHT = 78;

function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();

  const bgColor = useThemeColor({ light: "#fff", dark: "#14202b" }, "card");
  const textColor = useThemeColor({ light: "#666", dark: "#cfd8dc" }, "text");
  const activeColor = useThemeColor(
    { light: "#e53935", dark: "#ff6b6b" },
    "text"
  );

  if (
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname?.startsWith("/listing/")
  )
    return null;

  return (
    <View style={styles.safeArea}>
      <View style={[styles.container, { backgroundColor: bgColor }]}>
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
              <Text
                style={[
                  styles.icon,
                  { color: active ? activeColor : textColor },
                ]}
              >
                {tab.icon}
              </Text>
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

export default function RootLayout() {
  const pathname = usePathname();
  const showNav =
    pathname !== "/login" &&
    pathname !== "/signup" &&
    !pathname?.startsWith("/listing/");
  return (
    <AuthProvider>
      <React.Fragment>
        <View style={{ flex: 1, paddingBottom: showNav ? NAV_HEIGHT : 0 }}>
          <Stack screenOptions={{ headerShown: false }} />
        </View>
        <BottomNav />
      </React.Fragment>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "stretch",
    backgroundColor: "transparent",
    pointerEvents: "box-none",
  },
  container: {
    marginHorizontal: 0,
    marginBottom: 0,
    width: "100%",
    height: 78,
    backgroundColor: "#fff",
    borderRadius: 0,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 6 },
      },
      android: {
        elevation: 8,
      },
    }),
  },
  tab: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  icon: {
    fontSize: 20,
    color: "#666",
    marginBottom: 2,
  },
  iconActive: {
    color: "#e53935",
  },
  label: {
    fontSize: 11,
    color: "#666",
  },
  labelActive: {
    color: "#e53935",
  },
});
