import { StyleSheet, View, Pressable, Switch } from "react-native";
import { Image } from "expo-image";
import { ThemedText } from "../../components/themed-text";
import { ThemedView } from "../../components/themed-view";
import { AntDesign } from "@expo/vector-icons";
import { Sparkles } from "lucide-react-native";
import { useState, useEffect } from "react";

export type UploadPhotoRowProps = {
  images?: (number | { uri: string } | string)[];
  urls?: string[];
  accessToken?: string;
  onAdd?: () => void;
  onRemove?: (index: number) => void;
  onUrlsUpdate?: (urls: string[]) => void;
};

export function UploadPhotoRow({
  images = [],
  urls = [],
  accessToken,
  onAdd,
  onRemove,
  onUrlsUpdate,
}: UploadPhotoRowProps) {
  const [enhanceStates, setEnhanceStates] = useState<{
    [key: number]: {
      isEnhanced: boolean;
      isEnhancing: boolean;
      enhancedUrl: string | null;
      originalUrl: string;
    };
  }>({});

  const [displayImages, setDisplayImages] =
    useState<(number | { uri: string } | string)[]>(images);

  // Sync displayImages with images prop
  useEffect(() => {
    setDisplayImages(images);
  }, [images]);

  const handleEnhanceToggle = async (index: number) => {
    const currentState = enhanceStates[index];
    const currentUrl = urls[index];

    if (!currentUrl || !accessToken) return;

    // If we already have enhanced URL, just toggle
    if (currentState?.enhancedUrl) {
      const newIsEnhanced = !currentState.isEnhanced;
      const newImageUrl = newIsEnhanced
        ? currentState.enhancedUrl
        : currentState.originalUrl;

      console.log(`Toggling image ${index}:`, {
        newIsEnhanced,
        newImageUrl,
        enhancedUrl: currentState.enhancedUrl,
        originalUrl: currentState.originalUrl,
      });

      setEnhanceStates((prev) => ({
        ...prev,
        [index]: {
          ...prev[index],
          isEnhanced: newIsEnhanced,
        },
      }));

      // Update both the URL in parent and display image
      if (onUrlsUpdate) {
        const newUrls = [...urls];
        newUrls[index] = newImageUrl;
        onUrlsUpdate(newUrls);

        // Update display image
        const newDisplayImages = [...displayImages];
        newDisplayImages[index] = newImageUrl;
        setDisplayImages(newDisplayImages);
        console.log(`Display image updated to:`, newImageUrl);
      }
      return;
    }

    // First time enhancing - call API
    setEnhanceStates((prev) => ({
      ...prev,
      [index]: {
        isEnhanced: false,
        isEnhancing: true,
        enhancedUrl: null,
        originalUrl: currentUrl,
      },
    }));

    try {
      const response = await fetch(
        "https://lkoqfuyydutxtxrxubxd.supabase.co/functions/v1/images/enhance",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ imageUrl: currentUrl }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to enhance image");
      }

      const data = await response.json();

      setEnhanceStates((prev) => ({
        ...prev,
        [index]: {
          isEnhanced: true,
          isEnhancing: false,
          enhancedUrl: data.enhancedImageUrl,
          originalUrl: data.originalImageUrl,
        },
      }));
      console.log("Enhanced image URL:", data.enhancedImageUrl);
      console.log("Original image URL:", data.originalImageUrl);

      // Update both the URL in parent and display image
      if (onUrlsUpdate) {
        const newUrls = [...urls];
        newUrls[index] = data.enhancedImageUrl;
        onUrlsUpdate(newUrls);

        // Update display image
        const newDisplayImages = [...displayImages];
        newDisplayImages[index] = data.enhancedImageUrl;
        setDisplayImages(newDisplayImages);
      }
    } catch (error) {
      console.error("Error enhancing image:", error);
      setEnhanceStates((prev) => ({
        ...prev,
        [index]: {
          ...prev[index],
          isEnhancing: false,
        },
      }));
      alert("Failed to enhance image. Please try again.");
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="subtitle">Photos</ThemedText>

      <View style={styles.column}>
        {/* Display all images vertically */}
        {displayImages.map((image, index) => {
          const state = enhanceStates[index];

          // Determine subtext based on state
          let subtext = "Make it shine with AI magic";
          if (state?.isEnhancing) {
            subtext = "Enhancing your image...";
          } else if (state?.isEnhanced) {
            subtext = "Enhanced with AI";
          }

          console.log(`Rendering image ${index}:`, {
            imageSource:
              typeof image === "string"
                ? image.substring(0, 50) + "..."
                : image,
            isEnhanced: state?.isEnhanced,
          });

          return (
            <View key={index}>
              <View style={styles.imageContainer}>
                <Image
                  key={`image-${index}-${
                    state?.isEnhanced ? "enhanced" : "original"
                  }`}
                  source={image as any}
                  style={styles.thumb}
                  contentFit="cover"
                />

                {/* Enhancing overlay */}
                {state?.isEnhancing && (
                  <View style={styles.enhancingOverlay}>
                    <View style={styles.enhancingContent}>
                      <View style={styles.enhancingIconCircle}>
                        <Sparkles size={40} color="#9333ea" strokeWidth={2} />
                      </View>
                      <ThemedText style={styles.enhancingText}>
                        Enhancing...
                      </ThemedText>
                    </View>
                  </View>
                )}

                {onRemove && (
                  <Pressable
                    style={styles.removeButton}
                    onPress={() => onRemove(index)}
                  >
                    <AntDesign name="close" size={16} color="#fff" />
                  </Pressable>
                )}
              </View>

              {/* Enhancement toggle */}
              <View style={styles.enhanceToggleContainer}>
                <View style={styles.enhanceToggleLeft}>
                  <View style={styles.enhanceTextContainer}>
                    <View style={styles.enhanceLabelRow}>
                      <Sparkles size={16} color="#9333ea" strokeWidth={2} />
                      <ThemedText style={styles.enhanceLabel}>
                        Enhance Image
                      </ThemedText>
                    </View>
                    <ThemedText style={styles.enhanceSubtext}>
                      {subtext}
                    </ThemedText>
                  </View>
                </View>
                <Switch
                  value={state?.isEnhanced || false}
                  onValueChange={() => handleEnhanceToggle(index)}
                  disabled={state?.isEnhancing}
                  trackColor={{ false: "#d1d5db", true: "#c084fc" }}
                  thumbColor={state?.isEnhanced ? "#9333ea" : "#f3f4f6"}
                />
              </View>
            </View>
          );
        })}

        {/* Dashed upload box at the bottom */}
        <Pressable style={styles.addPlaceholder} onPress={onAdd}>
          <View style={styles.dashedBox}>
            <AntDesign name="camera" size={28} color="#9aa3ad" />
            <ThemedText style={styles.addText}>Add more photos</ThemedText>
          </View>
        </Pressable>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  column: {
    flexDirection: "column",
    gap: 20,
  },
  imageContainer: {
    position: "relative",
    width: "100%",
  },
  thumb: {
    width: "100%",
    height: 200,
    borderRadius: 12,
  },
  enhancingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  enhancingContent: {
    alignItems: "center",
    gap: 12,
  },
  enhancingIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#f3e8ff",
    alignItems: "center",
    justifyContent: "center",
  },
  enhancingText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#9333ea",
  },
  removeButton: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    borderRadius: 16,
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  enhanceToggleContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: "#f9fafb",
    borderRadius: 12,
    marginTop: 8,
  },
  enhanceToggleLeft: {
    flex: 1,
  },
  enhanceTextContainer: {
    flexDirection: "column",
    gap: 4,
  },
  enhanceLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  enhanceLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#111827",
  },
  enhanceSubtext: {
    fontSize: 12,
    color: "#6b7280",
    marginLeft: 24,
  },
  addPlaceholder: {
    width: "100%",
    minHeight: 120,
    borderRadius: 12,
  },
  dashedBox: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: "dashed" as const,
    borderColor: "#cfd7db",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    gap: 8,
  },
  addText: {
    fontSize: 14,
    color: "#6b7280",
  },
});
export default UploadPhotoRow;
