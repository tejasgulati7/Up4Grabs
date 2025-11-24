import { ThemedView } from "./components/themed-view";
import { ThemedText } from "./components/themed-text";
import Header from "./components/header";
import { SearchBar } from "./components/home/search-bar";
import { ScrollView, View, ActivityIndicator } from "react-native";
import MessageBlock from "./components/messages/message-block";
import { useRouter, useLocalSearchParams } from "expo-router";
import supabase, { SUPABASE_URL } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";
import { useState, useEffect } from "react";
import { getTimeAgo } from "./utils/date-utils";

type chatFullInfo = {
  id: string;
  ownerId: string;
  listingId: string;
  listingTitle: string;
  listingImage: number | string;
  ownerName: string;
  ownerImage: number | string;
  timeOfLastMessage: string;
  lastMessage: string;
};


export default function Messages() {
  const router = useRouter();
  const { auth } = useAuth();
  const [chats, setChats] = useState<chatFullInfo[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);
  const { query } = useLocalSearchParams<{ query?: string }>();

  useEffect(() => {
    let mounted = true;
    const getUserId = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!mounted) return;
        if (user?.id) {
          setUserId(user.id);
        } else {
          setLoading(false);
        }
        setAuthChecked(true);
      } catch (error) {
        console.error("Error getting user:", error);
        if (mounted) {
          setLoading(false);
          setAuthChecked(true);
        }
      }
    };
    getUserId();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    const getMessageChats = async () => {
      if (!auth.accessToken || !userId) {
        return;
      }

      try {
        const response = await fetch(
          `${SUPABASE_URL}/functions/v1/messaging/conversations`,
          {
            headers: {
              Authorization: `Bearer ${auth.accessToken}`,
            },
            method: "GET",
          }
        );
        const data = await response.json();

        const chatInfo: chatFullInfo[] = await Promise.all(
          data.map(async (chat: any) => {
            const listingInfo = await fetch(
              `${SUPABASE_URL}/functions/v1/listings/${chat.listing_id}`,
              {
                headers: {
                  Authorization: `Bearer ${auth.accessToken}`,
                },
                method: "GET",
              }
            );

            const listing = await listingInfo.json();

            const otherParticipantId = chat.participantIds.find(
              (id: string) => id !== userId
            );

            const otherParticipant = await fetch(
              `${SUPABASE_URL}/functions/v1/users/${otherParticipantId}`,
              {
                headers: {
                  Authorization: `Bearer ${auth.accessToken}`,
                },
                method: "GET",
              }
            );

            const otherInfo = await otherParticipant.json();

            const messages = await fetch(
              `${SUPABASE_URL}/functions/v1/messaging/conversations/${chat.id}/messages`,
              {
                headers: {
                  Authorization: `Bearer ${auth.accessToken}`,
                },
                method: "GET",
              }
            );
            const dataMessages = await messages.json();

            return {
              id: chat.id,
              ownerId: otherParticipantId,
              listingId: chat.listing_id,
              listingTitle: listing.title,
              listingImage: listing.photoUrls?.[0] ?? null,
              ownerName: otherInfo.displayName,
              ownerImage: otherInfo.photoUrl ?? null,
              timeOfLastMessage: chat.last_message_at,
              lastMessage: dataMessages[dataMessages.length - 1]?.text ?? null,
            };
          })
        );

        const filterChatInfo = query
          ? chatInfo.filter((chat) =>
              chat.ownerName
                ?.toLowerCase()
                .includes(String(query).toLowerCase())
            )
          : chatInfo;

        if (mounted) {
          setChats(filterChatInfo);
        }
      } catch (error) {
        console.error("Error getting message chats:", error);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    getMessageChats();
    return () => {
      mounted = false;
    };
  }, [auth.accessToken, userId, query]);

  if (loading || !authChecked) {
    return (
      <ThemedView
        style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
      >
        <ActivityIndicator size="large" color="#FA2B36" />
        <ThemedText style={{ marginTop: 12 }}>Loading chats...</ThemedText>
      </ThemedView>
    );
  }


  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 20,
          gap: 20,
        }}
      >
        <Header title="Messages" />
        <ThemedView
          style={{ flex: 1, alignItems: "center" }}
        >
          <View style={{ marginTop: 15, width: "100%"}}>
            <View style={{ marginBottom: 20 }}>
            <SearchBar messaging={true}/>
            </View>
            {chats.length > 0 ? 
            (chats.map((chat) => (
              <MessageBlock
                key={chat.id}
                imageProfile={chat.ownerImage}
                imageItem={chat.listingImage}
                name={chat.ownerName}
                title={chat.listingTitle}
                timeAgo={getTimeAgo(chat.timeOfLastMessage)}
                lastMessage={chat.lastMessage}
                
                onPress={() => router.push({
                  pathname: "/components/messages/message-chat",
                  params: {
                    id: chat.id,
                    ownerId: chat.ownerId,
                    listingId: chat.listingId,
                    listingTitle: chat.listingTitle,
                    listingImage: chat.listingImage,
                    ownerName: chat.ownerName,
                    ownerImage: chat.ownerImage,
                  },
                })}
                />
            ))) : query ? <ThemedText style={{textAlign: "center", marginTop: 20}}>{"No user matches the search"}</ThemedText> 
            : <ThemedText style={{textAlign: "center", marginTop: 20}}>{"Start a chat with a user to see chats here"}</ThemedText>}
            
          </View>
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}

