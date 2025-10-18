import { ThemedView } from "../components/themed-view";
import Header from "../components/header";
import { ScrollView } from "react-native";
import PostPageOne from "../components/posting/post-page-one";
import { useRouter } from "expo-router";

export default function PostOne() {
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
          title="Add Photos"
          post={true}
          icon="←"
          onIconPress={() => router.push("/")}

        />
        <PostPageOne></PostPageOne>

      </ScrollView>


    </ThemedView>
    
  );
}
