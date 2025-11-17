import { ThemedView } from "../themed-view";
import { ThemedText } from "../themed-text";
import { StyleSheet, View, Platform } from "react-native";
import { Camera, Upload, Sparkles, CheckCircle2 } from "lucide-react-native";
import { ThemedButton } from "../themed-button";
import { useThemeColor } from "../../hooks/use-theme-color";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { useAuth } from "@/lib/auth-context";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { decode } from "base64-arraybuffer";

const PostPageOne = () => {
  const colour = useThemeColor({ light: "#000000", dark: "#FFFFFF" }, "text");
  const router = useRouter();
  const { auth } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const uploadAndProcessImages = async (
    assets: ImagePicker.ImagePickerAsset[]
  ) => {
    setIsLoading(true);

    try
    {
      const imageUris: string[] = [];
      const publicUrls: string[] = [];

      // Step 1: Upload images directly to Supabase Storage
      for (let i = 0; i < assets.length; i++)
      {
        const img = assets[i];
        imageUris.push(img.uri);

        // Convert image to base64
        let base64 = null;
        if (img.base64)
        {
          base64 = img.base64;
        } else
        {
          // If not present, fetch and convert to base64
          const response = await fetch(img.uri);
          const blob = await response.blob();
          base64 = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result?.toString().split(",")[1] || "");
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
        }

        if (typeof base64 === "string")
        {
          // decode function and supabase import must be available
          const buffer = decode(base64);
          const file = `uploads/${Date.now()}_${i}.png`;
          const { data, error } = await supabase
            .storage
            .from('listing-images')
            .upload(file, buffer, {
              contentType: 'image/png'
            });
          if (error)
          {
            console.error("Image upload error to supabase", error.message, error);
          }
          if (data)
          {
            const { data: publicUrl } = supabase
              .storage
              .from('listing-images')
              .getPublicUrl(data.path);
            if (publicUrl)
            {
              publicUrls.push(publicUrl.publicUrl);
            }
          }
        }
      }

      // Step 2: Call AI autofill with the first image URL
      let autofillData = null;

      if (publicUrls.length > 0)
      {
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

        if (autofillRes.ok)
        {
          autofillData = await autofillRes.json();
        } else
        {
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
    } catch (error)
    {
      console.error("Error uploading photos:", error);
      alert("Failed to upload photos. Please try again.");
    } finally
    {
      setIsLoading(false);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted")
    {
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
    if (result.canceled)
    {
      return;
    }

    // If photo was taken, process it
    if (result.assets && result.assets.length > 0)
    {
      await uploadAndProcessImages(result.assets);
    }
  };

  const selectGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted")
    {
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
    if (result.canceled)
    {
      return;
    }

    // If images were selected, process them
    if (result.assets && result.assets.length > 0)
    {
      await uploadAndProcessImages(result.assets);
    }
  };

  // Show loading screen while uploading and processing
  if (isLoading)
  {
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
    width: Platform.OS === "web" ? "50%" : "100%",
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
