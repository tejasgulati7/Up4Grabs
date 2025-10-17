import { ThemedView } from "../components/themed-view";
import Header from "../components/header";
import { ScrollView } from "react-native";
import { useRouter } from "expo-router";
import ThemedButton from "../components/themed-button";
import ThemedText from "../components/themed-text";

export default function PostThree() {
    const router = useRouter();

  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 20,
          gap: 20,
        }}
      >
        <Header 
          title="Posted!"
          post={true}
          icon="←"
          onIconPress={() => router.push("/")}

        />
        <ThemedView style={{marginTop: 200}}>
            <ThemedText type="subtitle" style={{textAlign: "center"}}>Item posted successfully!</ThemedText>
            <ThemedText style={{ marginTop: 10, alignItems: "center", justifyContent: "center", marginBottom: 20, textAlign: "center"}} type="default">Your item is now live and people in your area can discover it.</ThemedText>

            <ThemedButton
                title="View My Listing"
                buttonType="primary"
                onPress={() => router.push("/")}
                style={{marginBottom: 15}}
            />

            <ThemedButton
                title="Post Another Item"
                buttonType="clear"
                onPress={() => router.push("/post/post-screen-one")}
            />
        </ThemedView>
        



      </ScrollView>


    </ThemedView>
    
  );
}
