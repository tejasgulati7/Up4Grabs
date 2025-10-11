import { Card } from "@/app/components/home/card";
import SearchBar from "@/app/components/home/search-bar";
import { Text, View } from "react-native";
export default function Index() {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <SearchBar />
      <Text>Welcome to Up4Grabs!</Text>

      <Card
        image={require("@/assets/images/icon.png")} // or { uri: 'https://...' }
        title="iPhone 12 with Case"
        distance="1.2 miles away"
        timeAgo="4 hours ago"
        favorite={false}
        onPress={() => console.log("card pressed")}
        onFavoritePress={(next) => console.log("favorite now", next)}
      />
    </View>
  );
}
