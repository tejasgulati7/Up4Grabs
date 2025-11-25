import { StyleSheet, ScrollView, View, TouchableOpacity, ActivityIndicator, TextInput, Platform, KeyboardAvoidingView } from "react-native";
import { Image } from "expo-image";
import { ThemedText } from "../themed-text";
import ThemedView from "../themed-view";
import ThemedButton from "../themed-button";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useAuth } from "@/lib/auth-context";
import { useState, useEffect, useRef } from "react";
import { SUPABASE_URL } from "@/lib/supabase";
import { useThemeColor } from "../../hooks/use-theme-color";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

type messageInfo = {
  id: string;
  conversationId: string;
  createdAt: string;
  photoUrl: number | string;
  senderId: string;
  text: string;
};

type aiMessageInfo = {
  senderId: string,
  message: string
}

type Listing = {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
  condition: string;
  photoUrls: string[];
  expiresAt: string | null;
  attributes: Record<string, string>;
  categoryPath: string;
  publicCenter: string;
  preciseLocation: string | null;
};

export function MessageChat() {
    const router = useRouter();
    const { auth } = useAuth();
    const params = useLocalSearchParams();

    const id = params.id;
    const ownerId = params.ownerId;
    const listingId = params.listingId;
    const listingTitle = params.listingTitle;
    const listingImage = params.listingImage ? params.listingImage : require("@/assets/images/icon.png");
    const ownerName = params.ownerName;
    const ownerImage = params.ownerImage ? params.ownerImage : require("@/assets/images/icon.png");
    const chatbot = params.chatbot ? params.chatbot : null;

    const [messages, setMessages] = useState<messageInfo[]>([]);
    const [loading, setLoading] = useState(true);
    const [inputText, setInputText] = useState("");
    const [aiResponse, setAiResponse] = useState<aiMessageInfo[]>([]);
    const [listing, setListing] = useState<Listing>();
    const scrollView = useRef<ScrollView>(null);

    const normalizeMessages = (raw: any[]): messageInfo[] =>
      raw.map((m) => ({
        id: m.id,
        conversationId: m.conversation_id,
        createdAt: m.created_at,
        photoUrl: m.photo_url,
        senderId: m.sender_id,
        text: m.text,
      }));

    const sendMessage = async (message: string) => {
      try {
        const response = await fetch(
          `${SUPABASE_URL}/functions/v1/messaging/conversations/${id}/messages`,
          {
            headers: {
              Authorization: `Bearer ${auth.accessToken}`,
            },
            method: "POST",
            body: JSON.stringify({
              text: message,
              photo_url: null,
            })
          }
        );
        if (response.ok) {
          return;
        } else {
          console.log("Error in sending a message, bad response", response)
        }

      } catch (error) {
        console.log("Error sending message ", error)
      }
    }

    const sendAIMessage = async (message: string) => {
      try {
        setAiResponse(prev => [...prev, { senderId: "me", message: message}]);
        setInputText("")
        const response = await fetch(
          `${SUPABASE_URL}/functions/v1/chatbot/${listingId}`,
          {
            headers: {
              Authorization: `Bearer ${auth.accessToken}`,
              "Content-Type": "application/json"
            },
            method: "POST",
            body: JSON.stringify({
              message: message,
            })
          }
        );
        const data = await response.json();
        if (response.ok) {
          setAiResponse(prev => [...prev, { senderId: "ai", message: data.reply}]);
          return;
        } else {
          console.log("Error in sending a message, bad response", response)
        }

      } catch (error) {
        console.log("Error sending message to the AI", error)
      }
    }
  
    const reloadMessage = async () => {
      if (!auth.accessToken) return;
      try {
        const response = await fetch(
          `${SUPABASE_URL}/functions/v1/messaging/conversations/${id}/messages`,
          {
            headers: {
              Authorization: `Bearer ${auth.accessToken}`,
            },
            method: "GET"
          }
        );
        if (!response.ok) {
          console.log("Failed to reload messages", response.status);
          return;
        }

        const data = await response.json();
        if (Array.isArray(data)) {
            setMessages(normalizeMessages(data));
        }

      } catch (error) {
        console.error("Error getting messages:", error);
      }
    }

    const handleSendMessage = async () => {
      if (!inputText.trim()) return;
      if (chatbot) {
        await sendAIMessage(inputText.trim());
      } else {
        await sendMessage(inputText.trim());
        reloadMessage();
      }
      setInputText("");
    };

    useEffect(() => {

      const getListing = async () => {
        try {
          const listingInfo = await fetch(
            `${SUPABASE_URL}/functions/v1/listings/${listingId}`,
            {
              headers: {
                Authorization: `Bearer ${auth.accessToken}`,
              },
              method: "GET"
            }
          );
  
          const data = await listingInfo.json();

          setListing(data);
  
        } catch (error) {
          console.error("Error getting listing", error);
        }
      }


    });

    useEffect(() => {
      if (chatbot) {
        return;
      }

      const inter = setInterval(() => {
        reloadMessage();
      }, 2500);

      return () => clearInterval(inter);
    }, [auth.accessToken]);

    useEffect(() => {
      if (chatbot) {
        setLoading(false);
        return;
      }

      let mounted = true;
      const getMessages = async () => {
        if (!auth.accessToken) {
          return;
        }

        try {
          const response = await fetch(
            `${SUPABASE_URL}/functions/v1/messaging/conversations/${id}/messages`,
            {
              headers: {
                Authorization: `Bearer ${auth.accessToken}`,
              },
              method: "GET"
            }
          );
          const data = await response.json();
          setMessages(normalizeMessages(data));

        } catch (error) {
          console.error("Error getting messages:", error);
        } finally {
          if (mounted) setLoading(false);
        }


      } 
      getMessages();
      console.log(messages);
      return () => {
      mounted = false;
    };

    }, [auth.accessToken, chatbot]);

    useEffect(() => {
      if (scrollView.current) {
        scrollView.current.scrollToEnd({ animated: true });
      }
    })


    if (loading) {
      return (
        <ThemedView
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <ActivityIndicator size="large" color="#FA2B36" />
          <ThemedText style={{ marginTop: 12 }}>Loading messages...</ThemedText>
        </ThemedView>
      );
    }

  if (chatbot) {
    return (
      <KeyboardAvoidingView style={{flex: 1, backgroundColor: "#111"}} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ThemedView style={styles.container}>
              <ThemedView style={styles.header}>
                  <View style={styles.right}>
                      <ThemedButton
                              buttonType="circular"
                              icon="←"
                              onPress={() => router.back()}
                          />
                  </View>
  
                  
                  {/* <Image source={ownerImage as any} style={styles.imageProfile} /> */}
                  <LinearGradient
                    colors={["#8B5CF6", "#EC4899"]}
                    start={{ x:0, y:0 }}
                    end={{ x:1, y:1 }}
                    style={styles.aiProfile}
                    >    
                        <Ionicons name="sparkles-outline" size={24} color="#FFF" />
                    </LinearGradient>
                  <View style={styles.detailColumn}>
                      <ThemedText type="defaultSemiBold" numberOfLines={2}>{"Up4Grabs AI"}</ThemedText>
                  </View>
              </ThemedView>
  
              <ThemedView style={styles.card}>
                  <Image source={listingImage as any} style={styles.itemImage} />
                  <View style={{ flex: 1, flexShrink: 1, minWidth: 0, marginRight: 12 }}>
                      <ThemedText style={styles.title} numberOfLines={2}>{listingTitle}</ThemedText>
                      <ThemedText style={styles.posterText}>{"Free Item"}</ThemedText>
                  </View>
                  <TouchableOpacity 
                    onPress={() => {
                      router.push({
                        pathname: `/listing/${listingId}` as any,
                        params: {
                          listingData: JSON.stringify(listing),
                        },
                      });
                    }}
                    >
                      <ThemedText style={styles.view}>View item</ThemedText>
                  </TouchableOpacity>
  
              </ThemedView>
  
              <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={{
                gap: 20,
              }}
              ref={scrollView}
            >
              <ThemedView style={{ alignItems: "center" }}>
                {aiResponse.length === 0 ? (
                  <ThemedText style={styles.placeholderText}>{`Start chatting with our AI`}</ThemedText>
                ) : (
                  aiResponse.map((message, index) => (
                    <View
                      key={index}
                      style={{
                      alignSelf:
                        message.senderId === "ai" ? "flex-start" : "flex-end",
                      backgroundColor:
                        message.senderId === "ai" ? "#2a2a2a" : "#FA2B36",
                      paddingHorizontal: 14,
                      paddingVertical: 10,
                      borderRadius: 12,
                      maxWidth: "75%",
                      marginBottom: 10,
                      marginHorizontal: 12,
                      }}
                    >
                      <ThemedText style={{ color: "white" }}>
                        {message.message}
                      </ThemedText>
                    </View>
                  ))
                )}
              </ThemedView>
  
        </ScrollView>
        <ThemedView style={styles.inputCard}>
            <TextInput
            placeholder="Your message here"
            placeholderTextColor="#888"
            style={styles.inputText}
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={handleSendMessage}
            returnKeyType="send"
            />
            <ThemedButton
              buttonType="circular"
              icon="➤"
              onPress={handleSendMessage}
            />
        </ThemedView> 
      </ThemedView> 
        
      </KeyboardAvoidingView>
      
    );
  }

  return (
    <KeyboardAvoidingView style={{flex: 1, backgroundColor: "#111"}} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ThemedView style={styles.container}>
            <ThemedView style={styles.header}>
                <View style={styles.right}>
                    <ThemedButton
                            buttonType="circular"
                            icon="←"
                            onPress={() => router.back()}
                        />
                </View>

                
                <Image source={ownerImage as any} style={styles.imageProfile} />
                <View style={styles.detailColumn}>
                    <ThemedText type="defaultSemiBold" numberOfLines={2}>{ownerName}</ThemedText>
                    <ThemedText style={styles.posterText}>{"Active Now"}</ThemedText>
                </View>

            </ThemedView>

            <ThemedView style={styles.card}>
                <Image source={listingImage as any} style={styles.itemImage} />
                <View style={{ flex: 1, flexShrink: 1, minWidth: 0, marginRight: 12 }}>
                    <ThemedText style={styles.title} numberOfLines={2}>{listingTitle}</ThemedText>
                    <ThemedText style={styles.posterText}>{"Free Item"}</ThemedText>
                </View>
                <TouchableOpacity 
                  onPress={() => {
                    router.push({
                      pathname: `/listing/${listingId}` as any,
                      params: {
                        listingData: JSON.stringify(listing),
                      },
                    });
                  }}
                  >
                    <ThemedText style={styles.view}>View item</ThemedText>
                </TouchableOpacity>

            </ThemedView>

            <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{
              gap: 20,
            }}
            ref={scrollView}
          >
            <ThemedView style={{alignItems:"center"}}>
              {messages.length === 0 ?
              <ThemedText style={styles.placeholderText}>{`Start chatting with ${ownerName}`}</ThemedText> :
              (Array.isArray(messages) ? messages.map((message) => (
                  <View
                    key={message.id}
                    style={{
                      alignSelf:
                        message.senderId === ownerId ? "flex-start" : "flex-end",
                      backgroundColor:
                        message.senderId === ownerId ? "#2a2a2a" : "#FA2B36",
                      paddingHorizontal: 14,
                      paddingVertical: 10,
                      borderRadius: 12,
                      maxWidth: "75%",
                      marginBottom: 10,
                      marginHorizontal: 12,
                    }}
                  >
                    <ThemedText style={{ color: "white" }}>
                      {message.text}
                    </ThemedText>
                  </View>
              )) : null)
              }
            </ThemedView>

      </ScrollView>
      <ThemedView style={styles.inputCard}>
          <TextInput
          placeholder="Your message here"
          placeholderTextColor="#888"
          style={styles.inputText}
          value={inputText}
          onChangeText={setInputText}
          onSubmitEditing={handleSendMessage}
          returnKeyType="send"
          />
          <ThemedButton
            buttonType="circular"
            icon="➤"
            onPress={handleSendMessage}
          />
      </ThemedView> 
    </ThemedView> 
      
    </KeyboardAvoidingView>
    
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 40,
    gap: 20,
  },
  inputCard: {
    flexDirection: "row",
    alignItems: "center",
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 12,
    backgroundColor: "#111",
    borderTopWidth: 1,
    borderColor: "#222",
  },
  inputText: {
    flex: 1,
    backgroundColor: "#2a2a2a",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    color: "white",
    marginRight: 15
  },
  view: {
    fontSize: 14,
    marginLeft: -2,
    color: "#FA2B36"
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    padding: 10
  },
  right: {
    marginLeft: 12,
  },
  left: {
    marginRight: 12,
  },
  title: {
    fontSize: 15,
  },
  card: {
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderColor: "#B0B0B0",
    padding: 14,
    marginBottom: 8,
    marginHorizontal: 16,
    backgroundColor: "#1a1a1a",
  },
  messageText: {
    fontSize: 15,
    marginTop: 8
  },
  imageContainer: {
    width: "30%",
    height: 110,
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 18,
  },
  imageProfile: {
    marginRight: 10,
    width: 45,
    height: 45,
    borderRadius: 25,
    marginLeft: 19
  },
  aiProfile: {
    marginRight: 10,
    width: 45,
    height: 45,
    borderRadius: 25,
    marginLeft: 19,
    alignItems: "center",
    justifyContent: "center"
  },
  itemImage: {
    width: 60,
    height: 60,
    borderRadius: 10,
    marginRight: 12
  },
  favButton: {
    position: "absolute",
    top: 8,
    left: 8,
  },
  star: {
    fontSize: 10,
    lineHeight: 12,
    marginLeft: 10,
    marginTop: 5,
    marginRight: -3,
  },
  info: {
    marginTop: 10,
  },
  chatName: {
    marginBottom: 5,
  },
  detailColumn: {
    flexDirection: "column",
  },
  rowStyle: {
    flexDirection: "row",
    marginTop: 2,
  },
  meta: {
    fontSize: 14,
    color: "#6b6b6b",
    marginTop: -2,
  },
  posterText: {
    fontSize: 14,
    color: "#6b6b6b",
    marginTop: -5
  },
  placeholderText: {
    fontSize: 18,
    color: "#6b6b6b",
    marginTop: -5
  },
});

export default MessageChat;
