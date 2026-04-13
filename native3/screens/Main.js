import React, { useState, useEffect } from "react";
import { 
    View, 
    Text, 
    FlatList, 
    TouchableOpacity, 
    StyleSheet, 
    Alert, 
    Modal, 
    TextInput,
    ActivityIndicator,
    Platform
} from "react-native";
import * as SecureStore from "expo-secure-store";
import axios from "axios";
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from "@react-navigation/native";

export default function Main() {
    const [activities, setActivities] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    
    const [modalVisible, setModalVisible] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({ id: null, name: "", when: "" });

    const [date, setDate] = useState(new Date());
    const [showPicker, setShowPicker] = useState(false);
    const [pickerMode, setPickerMode] = useState('date'); 

    const navigation = useNavigation();
    const BASE_URL = "http://sittha.net:5555";

    useEffect(() => {
        loadData();
    }, []);

    const getAuthHeader = async () => {
        const token = await SecureStore.getItemAsync("token");
        return { headers: { Authorization: "Bearer " + token } };
    };

    const forceLogout = async () => {
        await SecureStore.deleteItemAsync("token");
        const parentNav = navigation.getParent();
        if (parentNav) {
            parentNav.reset({ index: 0, routes: [{ name: 'SignIn' }] });
        } else {
            navigation.navigate('SignIn');
        }
    };

    // --- UPGRADED ERROR HANDLER ---
    const handleApiError = (error) => {
        if (!error.response) {
            Alert.alert("ข้อผิดพลาด", "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
            return;
        }

        const status = error.response.status;
        const data = error.response.data;

        // Smart extraction of backend error messages (handles standard APIs and .NET validation errors)
        let errorMessage = "เกิดข้อผิดพลาดในการเชื่อมต่อข้อมูล";
        
        if (data?.errors) {
            // Extract the first validation error if it exists (e.g., "The value '2024-05-10' is not valid")
            const firstErrorKey = Object.keys(data.errors)[0];
            errorMessage = data.errors[firstErrorKey][0];
        } else if (data?.message) {
            errorMessage = data.message;
        } else if (typeof data === 'string') {
            errorMessage = data;
        }

        // ONLY log out if the token is explicitly rejected (Unauthorized)
        if (status === 401 || status === 403) {
            Alert.alert(
                "เซสชันหมดอายุ", 
                "กรุณาเข้าสู่ระบบใหม่อีกครั้ง", 
                [{ text: "ตกลง", onPress: forceLogout }],
                { cancelable: false }
            );
        } else {
            // Show the ACTUAL validation error from the backend so you can debug!
            Alert.alert("ข้อผิดพลาด", errorMessage);
        }
    };

    const loadData = async () => {
        setIsLoading(true);
        try {
            const config = await getAuthHeader();
            const res = await axios.get(`${BASE_URL}/activities`, config);
            setActivities(res.data);
        } catch (error) {
            handleApiError(error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async () => {
        if (!formData.name || !formData.when) {
            Alert.alert("แจ้งเตือน", "กรุณากรอกข้อมูลให้ครบถ้วน");
            return;
        }

        try {
            const config = await getAuthHeader();
            
            if (isEditing) {
                await axios.put(`${BASE_URL}/activities/${formData.id}`, { 
                    name: formData.name, 
                    when: formData.when 
                }, config);
                setActivities((prev) => prev.map((x) => x.id === formData.id ? { ...formData } : x));
                Alert.alert("สำเร็จ", "แก้ไขกิจกรรมสำเร็จ");
            } else {
                await axios.post(`${BASE_URL}/activities`, { 
                    name: formData.name, 
                    when: formData.when 
                }, config);
                await loadData(); 
                Alert.alert("สำเร็จ", "เพิ่มกิจกรรมสำเร็จ");
            }
            
            setModalVisible(false);
        } catch (error) {
            handleApiError(error);
        }
    };

    const confirmDelete = (id) => {
        Alert.alert("ยืนยันการลบ", "คุณแน่ใจหรือไม่ว่าต้องการลบกิจกรรมนี้?", [
            { text: "ยกเลิก", style: "cancel" },
            { text: "ลบ", style: "destructive", onPress: () => deleteRow(id) }
        ]);
    };

    const deleteRow = async (id) => {
        try {
            const config = await getAuthHeader();
            await axios.delete(`${BASE_URL}/activities/${id}`, config);
            setActivities((prev) => prev.filter((x) => x.id !== id));
        } catch (error) {
            handleApiError(error);
        }
    };

    const openAddModal = () => {
        setFormData({ id: null, name: "", when: "" });
        setDate(new Date()); 
        setIsEditing(false);
        setModalVisible(true);
    };

    const openEditModal = (item) => {
        setFormData({ id: item.id, name: item.name, when: item.when });
        const parsedDate = new Date(item.when);
        if (!isNaN(parsedDate)) {
            setDate(parsedDate);
        }
        setIsEditing(true);
        setModalVisible(true);
    };

    const showMode = (currentMode) => {
        setShowPicker(true);
        setPickerMode(currentMode);
    };

    const onChangeDate = (event, selectedDate) => {
        if (event.type === "dismissed") {
            setShowPicker(false);
            return;
        }

        const currentDate = selectedDate || date;
        setDate(currentDate);

        if (pickerMode === 'date') {
            if (Platform.OS === 'android') {
                setShowPicker(false);
                setTimeout(() => showMode('time'), 50); 
            } else {
                setPickerMode('time'); 
            }
        } 
        else if (pickerMode === 'time') {
            if (Platform.OS === 'android') {
                setShowPicker(false); 
            }
            
            const year = currentDate.getFullYear();
            const month = String(currentDate.getMonth() + 1).padStart(2, '0');
            const day = String(currentDate.getDate()).padStart(2, '0');
            const hours = String(currentDate.getHours()).padStart(2, '0');
            const minutes = String(currentDate.getMinutes()).padStart(2, '0');
            
            // --- CORRECTED DATE FORMAT ---
            // Added the 'T' and appended ':00' to satisfy strict ISO 8601 backend parsers
            const apiFormattedDateTime = `${year}-${month}-${day}T${hours}:${minutes}:00`;
            setFormData({ ...formData, when: apiFormattedDateTime });
        }
    };

    const renderItem = ({ item }) => (
        <View style={styles.card}>
            <View style={styles.cardInfo}>
                <Text style={styles.activityName}>{item.name}</Text>
                {/* Replaced the 'T' with a space purely for visual display in the list */}
                <Text style={styles.activityDate}>{item.when.replace('T', ' ')}</Text>
            </View>
            <View style={styles.actionButtons}>
                <TouchableOpacity style={styles.editBtn} onPress={() => openEditModal(item)}>
                    <Text style={styles.btnText}>แก้ไข</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.deleteBtn} onPress={() => confirmDelete(item.id)}>
                    <Text style={styles.btnText}>ลบ</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            {isLoading ? (
                <ActivityIndicator size="large" color="#1976d2" style={{ marginTop: 50 }} />
            ) : (
                <FlatList
                    data={activities}
                    keyExtractor={(item) => item.id ? item.id.toString() : Math.random().toString()}
                    renderItem={renderItem}
                    contentContainerStyle={{ padding: 16, paddingBottom: 80 }}
                    ListEmptyComponent={<Text style={styles.emptyText}>ไม่มีกิจกรรม</Text>}
                />
            )}

            <TouchableOpacity style={styles.fab} onPress={openAddModal}>
                <Text style={styles.fabIcon}>+</Text>
            </TouchableOpacity>

            <Modal visible={modalVisible} transparent={true} animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>
                            {isEditing ? "แก้ไขกิจกรรม" : "เพิ่มกิจกรรมใหม่"}
                        </Text>
                        
                        <TextInput
                            style={styles.input}
                            placeholder="ชื่อกิจกรรม"
                            value={formData.name}
                            onChangeText={(text) => setFormData({ ...formData, name: text })}
                        />
                        
                        <TouchableOpacity 
                            style={styles.dateInputWrapper} 
                            onPress={() => showMode('date')}
                        >
                            {/* Make it visually pretty by hiding the 'T' and ':00' from the user */}
                            <Text style={[styles.dateInputText, !formData.when && { color: "#999" }]}>
                                {formData.when ? formData.when.replace('T', ' ').slice(0, 16) : "เลือกวันและเวลา"}
                            </Text>
                        </TouchableOpacity>

                        {showPicker && (
                            <DateTimePicker
                                value={date}
                                mode={pickerMode}
                                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                onChange={onChangeDate}
                            />
                        )}

                        {Platform.OS === 'ios' && showPicker && (
                            <View style={styles.iosPickerControls}>
                                {pickerMode === 'date' ? (
                                    <TouchableOpacity onPress={() => setPickerMode('time')} style={styles.iosDoneBtn}>
                                        <Text style={styles.iosNextText}>เลือกเวลา ➔</Text>
                                    </TouchableOpacity>
                                ) : (
                                    <TouchableOpacity onPress={() => setShowPicker(false)} style={styles.iosDoneBtn}>
                                        <Text style={styles.iosDoneText}>✔ ตกลง (Done)</Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        )}

                        <View style={styles.modalActions}>
                            <TouchableOpacity style={styles.cancelBtn} onPress={() => {
                                setModalVisible(false);
                                setShowPicker(false);
                            }}>
                                <Text style={styles.btnTextDark}>ยกเลิก</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                                <Text style={styles.btnText}>บันทึก</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#f4f6f8" },
    card: {
        backgroundColor: "#fff", padding: 16, borderRadius: 8, marginBottom: 12,
        flexDirection: "row", justifyContent: "space-between", alignItems: "center",
        shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2,
    },
    cardInfo: { flex: 1 },
    activityName: { fontSize: 16, fontWeight: "bold", color: "#333", marginBottom: 4 },
    activityDate: { fontSize: 14, color: "#666" },
    actionButtons: { flexDirection: "row", gap: 8 },
    editBtn: { backgroundColor: "#f5a623", paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6 },
    deleteBtn: { backgroundColor: "#e74c3c", paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6 },
    btnText: { color: "#fff", fontSize: 12, fontWeight: "bold" },
    btnTextDark: { color: "#333", fontSize: 14, fontWeight: "bold" },
    emptyText: { textAlign: "center", color: "#888", marginTop: 40, fontSize: 16 },
    fab: {
        position: "absolute", bottom: 24, right: 24, backgroundColor: "#1976d2",
        width: 56, height: 56, borderRadius: 28, justifyContent: "center", alignItems: "center",
        shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 5,
    },
    fabIcon: { color: "#fff", fontSize: 28, marginTop: -2 },
    modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", padding: 20 },
    modalContent: { backgroundColor: "#fff", padding: 20, borderRadius: 12, shadowColor: "#000", elevation: 5 },
    modalTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 16, textAlign: "center" },
    input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12, marginBottom: 12, fontSize: 16 },
    dateInputWrapper: {
        borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12, marginBottom: 12,
        justifyContent: "center", height: 52, backgroundColor: "#fff"
    },
    dateInputText: { fontSize: 16, color: "#000" },
    iosPickerControls: { flexDirection: "row", justifyContent: "flex-end", marginBottom: 10, paddingRight: 10 },
    iosDoneBtn: { padding: 8 },
    iosDoneText: { color: "#4caf50", fontWeight: "bold", fontSize: 16 }, 
    iosNextText: { color: "#1976d2", fontWeight: "bold", fontSize: 16 }, 
    modalActions: { flexDirection: "row", justifyContent: "flex-end", gap: 12, marginTop: 10 },
    cancelBtn: { backgroundColor: "#e0e0e0", paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8 },
    saveBtn: { backgroundColor: "#1976d2", paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8 }
});