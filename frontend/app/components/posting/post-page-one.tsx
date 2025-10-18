import { ThemedView } from "../themed-view";
import { ThemedText } from "../themed-text";
import { StyleSheet } from "react-native";
import { Camera, Upload } from "lucide-react-native";
import { ThemedButton } from "../themed-button";
import { useThemeColor } from "../../hooks/use-theme-color";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";

const PostPageOne = () => {
    const colour = useThemeColor({ light: "#000000", dark: "#FFFFFF" }, "text");
    const router = useRouter();

    const selectGallery = async () => {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        console.log("Gallery permissions denied.");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        quality: 1,
        selectionLimit: 3,
        base64: true
      })

      if (!result.canceled && result.assets) {
        const imageUris = [];
        const base64s = [];

        for (let i = 0; i < result.assets.length; i++) {
          const img = result.assets[i];
          imageUris.push(img.uri);
          base64s.push(img.base64);
        }
        
        router.push({
          pathname: "/post/post-screen-two",
          params: { images: JSON.stringify(imageUris), base64: JSON.stringify(base64s)},
        });
      }
    }

    return (
        <ThemedView
        style={styles.container}
      >
        <ThemedText type="subtitle">Add photos of your item</ThemedText>
        <ThemedText style={styles.text} type="default">Our AI will help you write the perfect description </ThemedText>

        <ThemedView style={styles.dashedContainer}>

        <Camera color="gray" size={75} style={styles.camera}/> 
        <ThemedText style={styles.text} type="default">Take a photo or upload from gallery </ThemedText>
        <ThemedButton
            title="Take Photo"
            buttonType="primary"
            icon={<Camera size={25} color="white" />}
            onPress={() => router.push("/post/post-screen-two")}
          />

        </ThemedView>

        <ThemedButton
            title="Choose from Gallery"
            buttonType="clear"
            icon={<Upload size={25} color={colour}/>}
            onPress={() => selectGallery()} 
          />

        <ThemedText style={styles.lowerText} type="default">✨ AI will automatically enhance your photos and suggest details</ThemedText>


      </ThemedView>

    );
};

const styles = StyleSheet.create({
    text: {
      marginTop: 10,
      alignItems: "center", 
      justifyContent: "center",
      marginBottom: 20
    },
    lowerText: {
      fontSize: 14,
      color: "#6b6b6b",
      textAlign: "center",
      marginTop: 10
    },
    container: {
      flex: 1, 
      alignItems: "center", 
      justifyContent: "center",
      paddingTop: 75
    },
    dashedContainer:{
      alignItems: "center", 
      borderWidth: 2,
      borderColor: "#6b6b6b",
      borderRadius: 18,
      borderStyle: "dashed",
      padding: 16,
      margin: 20,
      width: "100%",
      height: "58%"
    },
    camera:{
      marginTop: 15,
      marginBottom: 15
    }
  
  });
  

export default PostPageOne;
