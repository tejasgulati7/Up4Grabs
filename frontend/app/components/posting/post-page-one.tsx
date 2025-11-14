import { ThemedView } from "../themed-view";
import { ThemedText } from "../themed-text";
import { StyleSheet, View } from "react-native";
import { Camera, Upload, Sparkles, CheckCircle2 } from "lucide-react-native";
import { ThemedButton } from "../themed-button";
import { useThemeColor } from "../../hooks/use-theme-color";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { useAuth } from "@/lib/auth-context";
import { useState } from "react";

const PostPageOne = () => {
  const colour = useThemeColor({ light: "#000000", dark: "#FFFFFF" }, "text");
  const router = useRouter();
  const { auth } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const uploadAndProcessImages = async (
    assets: ImagePicker.ImagePickerAsset[]
  ) => {
    setIsLoading(true);

    try {
      const imageUris: string[] = [];
      const publicUrls: string[] = [];

      // Step 1: Upload images to the new API endpoint
      for (let i = 0; i < assets.length; i++) {
        const img = assets[i];
        imageUris.push(img.uri);

        // Create FormData for the image
        const formData = new FormData();

        // Extract filename from URI or use a default
        const uriParts = img.uri.split("/");
        const fileName = uriParts[uriParts.length - 1] || `image_${i}.jpg`;

        // @ts-ignore - React Native FormData supports this
        formData.append("file[]", {
          uri: img.uri,
          type: img.mimeType || "image/jpeg",
          name: fileName,
        });

        // Upload the image
        const uploadRes = await fetch(
          "https://lkoqfuyydutxtxrxubxd.supabase.co/functions/v1/uploads/photos",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${auth.accessToken}`,
            },
            body: formData,
          }
        );

        if (!uploadRes.ok) {
          const text = await uploadRes.text();
          throw new Error(`Upload failed: ${uploadRes.status} ${text}`);
        }

        const uploadData = await uploadRes.json();
        if (uploadData.files && uploadData.files.length > 0) {
          publicUrls.push(uploadData.files[0].url);
        }
      }

      // Step 2: Call AI autofill with the first image URL
      let autofillData = null;

      if (publicUrls.length > 0) {
        const autofillRes = await fetch(
          `https://lkoqfuyydutxtxrxubxd.supabase.co/functions/v1/ai-features/autofill?url=${encodeURIComponent(
            publicUrls[0]
          )}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${auth.accessToken}`,
            },
          }
        );

        if (autofillRes.ok) {
          autofillData = await autofillRes.json();
        } else {
          console.error("AI autofill failed:", await autofillRes.text());
        }
      }

      // Step 3: Navigate to post-screen-two with data
      router.push({
        pathname: "/post/post-screen-two",
        params: {
          images: JSON.stringify(imageUris),
          urls: JSON.stringify(publicUrls),
          autofill: autofillData ? JSON.stringify(autofillData) : undefined,
        },
      });
    } catch (error) {
      console.error("Error uploading photos:", error);
      alert("Failed to upload photos. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      console.log("Camera permissions denied.");
      alert("Camera permission is required to take photos.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      quality: 1,
      base64: false,
    });

    // If user cancels, result.canceled will be true and we just return (stay on screen)
    if (result.canceled) {
      return;
    }

    // If photo was taken, process it
    if (result.assets && result.assets.length > 0) {
      await uploadAndProcessImages(result.assets);
    }
  };

  const selectGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      console.log("Gallery permissions denied.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      quality: 1,
      selectionLimit: 1,
      base64: false,
    });

    // If user cancels, just return
    if (result.canceled) {
      return;
    }

    // If images were selected, process them
    if (result.assets && result.assets.length > 0) {
      await uploadAndProcessImages(result.assets);
    }
  };

  // Show loading screen while uploading and processing
  if (isLoading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        {/* AI Icon Circle */}
        <View style={styles.iconCircle}>
          <Sparkles size={50} color="#9333ea" strokeWidth={2} />
        </View>

        {/* Title */}
        <ThemedText style={styles.loadingTitle} type="title">
          ✨ AI is working its magic
        </ThemedText>

        {/* Subtitle */}
        <ThemedText style={styles.loadingSubtitle} type="default">
          Enhancing your image and analyzing details...
        </ThemedText>

        {/* Progress Checklist */}
        <View style={styles.checklistContainer}>
          <View style={styles.checklistItem}>
            <CheckCircle2 size={10} color="#22c55e" fill="#22c55e" />
            <ThemedText style={styles.checklistText}>
              Enhancing image quality
            </ThemedText>
          </View>

          <View style={styles.checklistItem}>
            <CheckCircle2 size={10} color="#22c55e" fill="#22c55e" />
            <ThemedText style={styles.checklistText}>
              Detecting category & type
            </ThemedText>
          </View>

          <View style={styles.checklistItem}>
            <CheckCircle2 size={10} color="#22c55e" fill="#22c55e" />
            <ThemedText style={styles.checklistText}>
              Analyzing attributes
            </ThemedText>
          </View>

          <View style={styles.checklistItem}>
            <CheckCircle2 size={10} color="#22c55e" fill="#22c55e" />
            <ThemedText style={styles.checklistText}>
              Generating description
            </ThemedText>
          </View>
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="subtitle">Add photos of your item</ThemedText>
      <ThemedText style={styles.text} type="default">
        Our AI will help you write the perfect description{" "}
      </ThemedText>

      <ThemedView style={styles.dashedContainer}>
        <Camera color="gray" size={75} style={styles.camera} />
        <ThemedText style={styles.text} type="default">
          Take a photo or upload from gallery{" "}
        </ThemedText>
        <ThemedButton
          title="Take Photo"
          buttonType="primary"
          icon={<Camera size={25} color="white" />}
          onPress={() => takePhoto()}
        />
      </ThemedView>

      <ThemedButton
        title="Choose from Gallery"
        buttonType="clear"
        icon={<Upload size={25} color={colour} />}
        onPress={() => selectGallery()}
      />

      <ThemedText style={styles.lowerText} type="default">
        ✨ AI will automatically enhance your photos and suggest details
      </ThemedText>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  text: {
    marginTop: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  lowerText: {
    fontSize: 14,
    color: "#6b6b6b",
    textAlign: "center",
    marginTop: 10,
  },
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 75,
  },
  dashedContainer: {
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#6b6b6b",
    borderRadius: 18,
    borderStyle: "dashed",
    padding: 16,
    margin: 20,
    width: "100%",
    height: "58%",
  },
  camera: {
    marginTop: 15,
    marginBottom: 15,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  iconCircle: {
    width: 90,
    height: 90,
    borderRadius: 60,
    backgroundColor: "#f3e8ff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 30,
  },
  loadingTitle: {
    fontSize: 20,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 12,
  },
  loadingSubtitle: {
    fontSize: 14,
    color: "#6b6b6b",
    textAlign: "center",
    marginBottom: 30,
  },
  checklistContainer: {
    width: "100%",
    maxWidth: 300,
    gap: 16,
  },
  checklistItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  checklistText: {
    fontSize: 16,
    color: "#374151",
  },
});

export default PostPageOne;
