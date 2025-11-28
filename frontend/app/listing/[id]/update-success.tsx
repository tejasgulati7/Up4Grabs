import { ThemedView } from "../../components/themed-view";
import { ThemedText } from "../../components/themed-text";
import { StyleSheet, View } from "react-native";
import { ThemedButton } from "../../components/themed-button";
import { useRouter } from "expo-router";
import { CheckCircle } from "lucide-react-native";

export default function UpdateSuccess() {
    const router = useRouter();

    return (
        <ThemedView style={styles.container}>
            <View style={styles.content}>
                {/* Success Icon */}
                <View style={styles.iconCircle}>
                    <CheckCircle size={60} color="#22c55e" strokeWidth={2} />
                </View>

                {/* Title */}
                <ThemedText style={styles.title} type="title">
                    Listing updated successfully
                </ThemedText>

                {/* Subtitle */}
                <ThemedText style={styles.subtitle} type="default">
                    Your changes have been saved
                </ThemedText>

                {/* Buttons */}
                <View style={styles.buttonContainer}>
                    <ThemedButton
                        title="Back to Profile"
                        buttonType="primary"
                        onPress={() => router.replace("/profile" as any)}
                    />

                    <ThemedButton
                        title="Post Another Item"
                        buttonType="clear"
                        onPress={() => router.replace("/post/post-screen-one" as any)}
                    />
                </View>
            </View>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    content: {
        alignItems: "center",
        width: "100%",
        maxWidth: 400,
    },
    iconCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: "#dcfce7",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 32,
    },
    title: {
        fontSize: 24,
        fontWeight: "600",
        textAlign: "center",
        marginBottom: 12,
    },
    subtitle: {
        fontSize: 16,
        color: "#6b7280",
        textAlign: "center",
        marginBottom: 40,
    },
    buttonContainer: {
        width: "100%",
        gap: 12,
    },
});
