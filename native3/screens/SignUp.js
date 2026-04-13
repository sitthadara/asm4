import React, { useState } from "react";
import { 
    View, 
    Text, 
    TextInput, 
    TouchableOpacity, 
    StyleSheet, 
    Alert, 
    KeyboardAvoidingView, 
    Platform,
    ScrollView,
    ActivityIndicator
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import axios from "axios";
import * as SecureStore from "expo-secure-store";

const steps = ["ชื่อ", "บัญชี", "ยืนยัน"];

export default function SignUp() {
    const [activeStep, setActiveStep] = useState(0);
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const navigation = useNavigation();

    const [form, setForm] = useState({
        title: "",
        firstName: "",
        lastName: "",
        nationalId: "",
        password: "",
        confirmPassword: ""
    });

    const register = async () => {
        setIsLoading(true);
        try {
            const response = await axios.post("http://sittha.net:5555/Users", {
                title: form.title,
                firstName: form.firstName,
                lastName: form.lastName,
                nationalId: form.nationalId.replace(/-/g, ""),
                password: form.password
            });

            const token = response.data?.token;
            if (token) {
                await SecureStore.setItemAsync("token", token);
            }
            
            Alert.alert("สำเร็จ", "สมัครสมาชิกเรียบร้อยแล้ว", [
                { text: "ตกลง", onPress: () => navigation.replace("MainDrawer") }
            ]);

        } catch (error) {
            const errorMessage = error?.response?.data?.message || "การลงทะเบียนล้มเหลว";
            Alert.alert("ข้อผิดพลาด", errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const validateStep = () => {
        let newErrors = {};

        if (activeStep === 0) {
            if (!form.title) newErrors.title = "กรุณาเลือกคำนำหน้า";
            if (!form.firstName) newErrors.firstName = "กรุณากรอกชื่อ";
            if (!form.lastName) newErrors.lastName = "กรุณากรอกนามสกุล";
        }

        if (activeStep === 1) {
            if (!form.nationalId || form.nationalId.length !== 17)
                newErrors.nationalId = "กรุณากรอกเลขบัตรให้ครบ";
            if (!form.password)
                newErrors.password = "กรุณากรอกรหัสผ่าน";
            if (!form.confirmPassword)
                newErrors.confirmPassword = "กรุณายืนยันรหัสผ่าน";
            if (form.password && form.confirmPassword && form.password !== form.confirmPassword)
                newErrors.confirmPassword = "รหัสผ่านไม่ตรงกัน";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = () => {
        if (!validateStep()) return;
        
        if (activeStep === steps.length - 1) {
            register();
            return;
        }
        setActiveStep((prev) => prev + 1);
    };

    const handleBack = () => {
        if (activeStep === 0) {
            navigation.navigate("SignIn"); // Assuming your login route is named SignIn
        } else {
            setActiveStep((prev) => prev - 1);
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

    const renderStep = () => {
        switch (activeStep) {
            case 0:
                return (
                    <View style={styles.formStack}>
                        <Text style={styles.label}>คำนำหน้า</Text>
                        <View style={styles.chipContainer}>
                            {["นาย", "นาง", "นางสาว"].map((t) => (
                                <TouchableOpacity 
                                    key={t}
                                    style={[styles.chip, form.title === t && styles.chipActive]}
                                    onPress={() => setForm({ ...form, title: t })}
                                >
                                    <Text style={[styles.chipText, form.title === t && styles.chipTextActive]}>{t}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        {errors.title && <Text style={styles.errorText}>{errors.title}</Text>}

                        <TextInput
                            style={[styles.input, errors.firstName && styles.inputError]}
                            placeholder="ชื่อ"
                            value={form.firstName}
                            onChangeText={(text) => setForm({ ...form, firstName: text })}
                        />
                        {errors.firstName && <Text style={styles.errorText}>{errors.firstName}</Text>}

                        <TextInput
                            style={[styles.input, errors.lastName && styles.inputError]}
                            placeholder="นามสกุล"
                            value={form.lastName}
                            onChangeText={(text) => setForm({ ...form, lastName: text })}
                        />
                        {errors.lastName && <Text style={styles.errorText}>{errors.lastName}</Text>}
                    </View>
                );
            case 1:
                return (
                    <View style={styles.formStack}>
                        <TextInput
                            style={[styles.input, errors.nationalId && styles.inputError]}
                            placeholder="เลขบัตรประชาชน 13 หลัก"
                            value={form.nationalId}
                            onChangeText={(text) => setForm({ ...form, nationalId: formatThaiID(text) })}
                            keyboardType="number-pad"
                            maxLength={17}
                        />
                        {errors.nationalId && <Text style={styles.errorText}>{errors.nationalId}</Text>}

                        <TextInput
                            style={[styles.input, errors.password && styles.inputError]}
                            placeholder="รหัสผ่าน"
                            value={form.password}
                            onChangeText={(text) => setForm({ ...form, password: text })}
                            secureTextEntry
                        />
                        {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}

                        <TextInput
                            style={[styles.input, errors.confirmPassword && styles.inputError]}
                            placeholder="ยืนยันรหัสผ่าน"
                            value={form.confirmPassword}
                            onChangeText={(text) => setForm({ ...form, confirmPassword: text })}
                            secureTextEntry
                        />
                        {errors.confirmPassword && <Text style={styles.errorText}>{errors.confirmPassword}</Text>}
                    </View>
                );
            case 2:
                return (
                    <View style={styles.formStack}>
                        <Text style={styles.summaryLabel}>ตรวจสอบข้อมูล</Text>
                        <View style={styles.summaryBox}>
                            <Text style={styles.summaryText}>คำนำหน้า: {form.title}</Text>
                            <Text style={styles.summaryText}>ชื่อ: {form.firstName}</Text>
                            <Text style={styles.summaryText}>นามสกุล: {form.lastName}</Text>
                            <Text style={styles.summaryText}>เลขบัตรประชาชน: {form.nationalId}</Text>
                        </View>
                    </View>
                );
            default:
                return null;
        }
    };

    return (
        <KeyboardAvoidingView 
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.container}
        >
            <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
                <View style={styles.paper}>
                    
                    <Text style={styles.headerTitle}>สมัครสมาชิก</Text>

                    {/* Custom Stepper UI */}
                    <View style={styles.stepperContainer}>
                        {steps.map((label, index) => (
                            <View key={label} style={styles.stepIndicator}>
                                <View style={[styles.stepCircle, activeStep >= index && styles.stepCircleActive]}>
                                    <Text style={[styles.stepNumber, activeStep >= index && styles.stepNumberActive]}>
                                        {index + 1}
                                    </Text>
                                </View>
                                <Text style={[styles.stepLabel, activeStep >= index && styles.stepLabelActive]}>
                                    {label}
                                </Text>
                            </View>
                        ))}
                    </View>

                    {/* Form Fields */}
                    {isLoading ? (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color="#1976d2" />
                            <Text style={styles.loadingText}>กำลังสมัครสมาชิก...</Text>
                        </View>
                    ) : (
                        <View style={styles.stepContent}>
                            {renderStep()}
                        </View>
                    )}

                    {/* Navigation Buttons */}
                    <View style={styles.buttonRow}>
                        <TouchableOpacity onPress={handleBack} style={styles.backButton} disabled={isLoading}>
                            <Text style={styles.backButtonText}>
                                {activeStep === 0 ? "เข้าสู่ระบบ" : "กลับ"}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity onPress={handleNext} style={styles.nextButton} disabled={isLoading}>
                            <Text style={styles.nextButtonText}>
                                {activeStep === steps.length - 1 ? "สมัคร" : "ถัดไป"}
                            </Text>
                        </TouchableOpacity>
                    </View>

                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f4f6f8",
    },
    scrollContainer: {
        flexGrow: 1,
        justifyContent: "center",
        padding: 20,
    },
    paper: {
        backgroundColor: "#ffffff",
        padding: 24,
        borderRadius: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: "bold",
        textAlign: "center",
        marginBottom: 24,
        color: "#333",
    },
    stepperContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 30,
        paddingHorizontal: 10,
    },
    stepIndicator: {
        alignItems: "center",
    },
    stepCircle: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: "#e0e0e0",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 8,
    },
    stepCircleActive: {
        backgroundColor: "#1976d2",
    },
    stepNumber: {
        color: "#666",
        fontWeight: "bold",
    },
    stepNumberActive: {
        color: "#fff",
    },
    stepLabel: {
        fontSize: 12,
        color: "#888",
    },
    stepLabelActive: {
        color: "#1976d2",
        fontWeight: "bold",
    },
    stepContent: {
        minHeight: 220,
    },
    formStack: {
        gap: 16,
    },
    label: {
        fontSize: 14,
        color: "#555",
        marginBottom: -8,
        marginLeft: 4,
    },
    input: {
        height: 52,
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
        paddingHorizontal: 14,
        fontSize: 16,
        backgroundColor: "#fafafa",
    },
    inputError: {
        borderColor: "#d32f2f",
    },
    errorText: {
        color: "#d32f2f",
        fontSize: 12,
        marginTop: -12,
        marginLeft: 4,
    },
    chipContainer: {
        flexDirection: "row",
        gap: 10,
    },
    chip: {
        flex: 1,
        paddingVertical: 12,
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
        alignItems: "center",
        backgroundColor: "#fafafa",
    },
    chipActive: {
        borderColor: "#1976d2",
        backgroundColor: "#e3f2fd",
    },
    chipText: {
        color: "#666",
        fontSize: 16,
    },
    chipTextActive: {
        color: "#1976d2",
        fontWeight: "bold",
    },
    summaryLabel: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#333",
        marginBottom: 8,
    },
    summaryBox: {
        backgroundColor: "#f9f9f9",
        padding: 16,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#eee",
        gap: 10,
    },
    summaryText: {
        fontSize: 16,
        color: "#444",
    },
    loadingContainer: {
        minHeight: 220,
        justifyContent: "center",
        alignItems: "center",
        gap: 16,
    },
    loadingText: {
        fontSize: 16,
        color: "#666",
    },
    buttonRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 20,
    },
    backButton: {
        paddingVertical: 12,
        paddingHorizontal: 20,
        justifyContent: "center",
    },
    backButtonText: {
        color: "#1976d2",
        fontSize: 16,
        fontWeight: "600",
    },
    nextButton: {
        backgroundColor: "#1976d2",
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
        justifyContent: "center",
    },
    nextButtonText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "bold",
    }
});