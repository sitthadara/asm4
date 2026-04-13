import React, { useState } from "react";
import { 
    View, 
    Text, 
    TextInput, 
    TouchableOpacity, 
    StyleSheet, 
    Alert, 
    KeyboardAvoidingView, 
    Platform 
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import axios from "axios";
import * as SecureStore from "expo-secure-store";

export default function SignIn() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    
    const navigation = useNavigation();

    const login = async () => {
        if (!username || !password) {
            Alert.alert("ข้อผิดพลาด", "กรุณากรอกข้อมูลให้ครบถ้วน");
            return;
        }

        setIsLoading(true);

        try {
            // Remove dashes before sending to the API
            const nationalId = username.replace(/-/g, "");
            const response = await axios.post("http://sittha.net:5555/Tokens", { 
                nationalId, 
                password 
            });

            const token = response.data?.token;
            if (token) {
                // Save token securely on the device instead of using web cookies
                await SecureStore.setItemAsync("token", token);
            }
            
            // Use replace so the user cannot swipe back to the login screen
            navigation.replace("MainDrawer");

        } catch (error) {
            const errorMessage = error?.response?.data?.message || "ข้อมูลประจำตัวไม่ถูกต้อง (Invalid Credentials)";
            Alert.alert("เข้าสู่ระบบล้มเหลว", errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const formatThaiID = (value) => {
        const digits = value.replace(/\D/g, "").slice(0, 13);
        const parts = [
            digits.slice(0, 1),
            digits.slice(1, 5),
            digits.slice(5, 10),
            digits.slice(10, 12),
            digits.slice(12, 13),
        ].filter(Boolean);

        return parts.join("-");
    };

    return (
        <KeyboardAvoidingView 
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.container}
        >
            <View style={styles.paper}>
                {/* Header Section */}
                <View style={styles.header}>
                    <Text style={styles.title}>เข้าสู่ระบบ</Text>
                    <Text style={styles.subtitle}>
                        กรุณากรอกเลขประจำตัวประชาชนและรหัสผ่าน
                    </Text>
                </View>

                {/* Form Section (Using flex gap for spacing, similar to MUI Stack) */}
                <View style={styles.formStack}>
                    <TextInput
                        style={styles.input}
                        placeholder="เลขบัตรประจำตัวประชาชน 13 หลัก"
                        value={username}
                        onChangeText={(text) => setUsername(formatThaiID(text))}
                        keyboardType="number-pad"
                        maxLength={17} // 13 digits + 4 dashes
                    />

                    <TextInput
                        style={styles.input}
                        placeholder="รหัสผ่าน"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                    />

                    <TouchableOpacity 
                        style={[styles.button, isLoading && styles.buttonDisabled]} 
                        onPress={login}
                        disabled={isLoading}
                    >
                        <Text style={styles.buttonText}>
                            {isLoading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => navigation.navigate("SignUp")}>
                        <Text style={styles.linkText}>
                            สมัครสมาชิก
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}

// Emulating the MUI Theme via React Native Stylesheet
const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#f4f6f8", // Matching your soft web background
        padding: 20,
    },
    paper: {
        width: "100%",
        maxWidth: 400,
        backgroundColor: "#ffffff",
        padding: 30,
        borderRadius: 16, // Matching MUI borderRadius: 3
        // iOS Shadow (MUI elevation equivalent)
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        // Android Shadow
        elevation: 4,
    },
    header: {
        alignItems: "center",
        marginBottom: 24,
    },
    title: {
        fontSize: 28,
        fontWeight: "700",
        color: "#1976d2", // MUI Primary Blue
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        color: "#666666",
        textAlign: "center",
    },
    formStack: {
        gap: 20, // Clean vertical spacing!
    },
    input: {
        height: 52,
        borderWidth: 1,
        borderColor: "#cccccc",
        borderRadius: 8,
        paddingHorizontal: 14,
        fontSize: 16,
        backgroundColor: "#ffffff",
    },
    button: {
        backgroundColor: "#1976d2", // MUI Primary Blue
        height: 52,
        borderRadius: 8,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 8,
    },
    buttonDisabled: {
        backgroundColor: "#90caf9", // Lighter blue when loading
    },
    buttonText: {
        color: "#ffffff",
        fontSize: 16,
        fontWeight: "bold",
    },
    linkText: {
        color: "#1976d2",
        textAlign: "center",
        fontSize: 14,
        fontWeight: "500",
        marginTop: 8,
    }
});