import React, { useEffect, useRef, useState } from "react";
import {
  ScrollView,
  View,
  StyleSheet,
  useColorScheme,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ThemedView } from "./components/themed-view";
import { ThemedText } from "./components/themed-text";
import Header from "./components/header";
import { useRouter } from "expo-router";
import { useNotifications } from "./hooks/use-notifications";
import { useAuth } from "../lib/auth-context";
import { supabase } from "../lib/supabase";

export default function Notifications() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const { auth } = useAuth();
  const [userId, setUserId] = useState<string | null>(null);
  
  // Track which notifications should still appear bold (visual only)
  const [visuallyUnreadIds, setVisuallyUnreadIds] = useState<Set<string>>(new Set());
  
  // Get user ID
  useEffect(() => {
    const getUserId = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.id) {
        setUserId(user.id);
      }
    };
    getUserId();
  }, []);

  const { notifications, markAllAsRead } = useNotifications(userId);
  const hasMarkedAsRead = useRef(false);

  // Mark ALL unread notifications as read immediately when page loads
  // This ensures the badge disappears instantly, even if user navigates away
  // But we keep them visually bold for 3 seconds for user reading convenience
  useEffect(() => {
    if (!hasMarkedAsRead.current && notifications.length > 0) {
      const unreadNotifications = notifications.filter(n => !n.read);
      
      if (unreadNotifications.length > 0) {
        // 1. Mark as read in database IMMEDIATELY (badge disappears right away)
        markAllAsRead();
        hasMarkedAsRead.current = true;
        
        // 2. Track these IDs for VISUAL bold styling only
        const unreadIds = new Set(unreadNotifications.map(n => n.notification_id));
        setVisuallyUnreadIds(unreadIds);
        
        // 3. Remove bold styling after 3 seconds (visual only, already marked as read)
        setTimeout(() => {
          setVisuallyUnreadIds(new Set());
        }, 3000);
      }
    }
  }, [notifications, markAllAsRead]);

  const getTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInMs = now.getTime() - date.getTime();
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInDays === 1) return "1d ago";
    if (diffInDays < 7) return `${diffInDays}d ago`;
    
    return date.toLocaleDateString();
  };

  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.container}
      >
        <Header title="Notifications" icon="back" />

        {notifications.length > 0 ? (
          <View style={styles.notificationsList}>
            {notifications.map((notification, index) => {
              // Check if this notification should appear bold (visual only)
              const isVisuallyUnread = visuallyUnreadIds.has(notification.notification_id);
              
              const isClickable = !!notification.listing_id;

              return (
                <Pressable
                  key={notification.notification_id}
                  onPress={() => {
                    if (notification.listing_id) {
                      router.push(`/listing/${notification.listing_id}`);
                    }
                  }}
                  style={({ pressed }) => [
                    styles.notificationCard,
                    isDark && styles.notificationCardDark,
                    isVisuallyUnread && styles.unreadNotification,
                    isVisuallyUnread && isDark && styles.unreadNotificationDark,
                    pressed && isClickable && { opacity: 0.7 },
                    index !== notifications.length - 1 && styles.notificationCardBorder,
                    isDark && index !== notifications.length - 1 && styles.notificationCardBorderDark,
                  ]}
                >
                  <View style={styles.notificationRow}>
                    <View style={styles.notificationContent}>
                      <ThemedText
                        style={[
                          styles.notificationText,
                          isVisuallyUnread && styles.unreadText
                        ]}
                      >
                        {notification.text}
                      </ThemedText>
                      <ThemedText
                        style={styles.notificationTime}
                        lightColor="#6b7280"
                        darkColor="#9ca3af"
                      >
                        {getTimeAgo(notification.created_at)}
                      </ThemedText>
                    </View>
                    {isClickable && (
                      <Ionicons
                        name="chevron-forward"
                        size={20}
                        color={isDark ? "#9ca3af" : "#6b7280"}
                        style={styles.chevron}
                      />
                    )}
                  </View>
                </Pressable>
              );
            })}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <ThemedText type="title" style={{ marginBottom: 8 }}>
              No notifications
            </ThemedText>
            <ThemedText
              style={{ textAlign: "center" }}
              lightColor="#6b7280"
              darkColor="#9ca3af"
            >
              You're all caught up!
            </ThemedText>
          </View>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 20,
    paddingBottom: 40,
  },
  notificationsList: {
    gap: 0,
  },
  notificationCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 0,
  },
  notificationCardDark: {
    backgroundColor: "#000",
  },
  unreadNotification: {
    backgroundColor: "#f0f9ff",
  },
  unreadNotificationDark: {
    backgroundColor: "#1e293b",
  },
  notificationCardBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  notificationCardBorderDark: {
    borderBottomColor: "#374151",
  },
  notificationRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  notificationContent: {
    flex: 1,
    gap: 8,
  },
  chevron: {
    marginLeft: 12,
  },
  notificationText: {
    fontSize: 15,
    lineHeight: 22,
  },
  unreadText: {
    fontWeight: "700",
  },
  notificationTime: {
    fontSize: 13,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
});

