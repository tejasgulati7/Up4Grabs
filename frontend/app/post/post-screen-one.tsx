import { ThemedView } from "../components/themed-view";
import Header from "../components/header";
import { ScrollView } from "react-native";
import PostPageOne from "../components/posting/post-page-one";

export default function PostOne() {
  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 20,
          gap: 20,
        }}
      >
        <Header title="Add Photos" post={true} />
        <PostPageOne></PostPageOne>
      </ScrollView>
    </ThemedView>
  );
}
