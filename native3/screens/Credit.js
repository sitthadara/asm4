// import React from 'react';
// import { View, Text, Button, StyleSheet } from 'react-native';
// import { useNavigation } from '@react-navigation/native';
// const Credit = () => {
//     const navigation = useNavigation();
//     return (
//         <View style={styles.container}>
//             <Text style={styles.title}>Credit Screen</Text>
//             <Button
//                 title="Back to Home"
//                 onPress={() => navigation.goBack()}
//             />
//         </View>
//     );
// };

// const styles = StyleSheet.create({
//     container: {
//         flex: 1,
//         justifyContent: 'center',
//         alignItems: 'center'
//     },
//     title: {
//         fontSize: 24,
//         marginBottom: 20,
//     }
//  });

//  export default Credit

import React, { useState } from "react";
import { View, Text, Image, StyleSheet, ScrollView } from "react-native";

// Note: I temporarily changed the local "/ice.png" paths to remote URLs so the code won't crash.
// To use local images in React Native, you must use require(), like this:
// image: require("../../assets/ice.png")
const credits = [
    {
        title: "นายสิทธา ดาราพิสุทธิ์",
        subtitle: "6634473123",
        image: "https://unavatar.io/github/sitthadara",
    },
    {
        title: "นายธนาธร ทรงฉาย",
        subtitle: "6634422123",
        image: require("../assets/ice.png"), 
    },
    {
        title: "นายณัฐดนัย ศรีพล",
        subtitle: "6634417023",
        image: require("../assets/jome.png"),
    },
];

// 1. Sub-component to handle individual image error states
const CreditCard = ({ item }) => {
    // Determine the initial source format:
    // If it's a string, format it as a URI object. Otherwise, it's a local require() number.
    const initialSource = typeof item.image === 'string' 
        ? { uri: item.image } 
        : item.image;

    const [imageSource, setImageSource] = useState(initialSource);

    return (
        <View style={styles.card}>
            <Image
                source={imageSource}
                style={styles.avatar}
                // If it fails to load, fallback to a remote placeholder URI
                onError={() => setImageSource({ uri: "https://via.placeholder.com/120" })}
            />
            <View style={styles.cardContent}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.subtitle}>{item.subtitle}</Text>
            </View>
        </View>
    );
};

export default function Credit() {
    return (
        <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.grid}>
                {credits.map((item, index) => (
                    <CreditCard key={index} item={item} />
                ))}
            </View>
        </ScrollView>
    );
}

// Emulating the MUI Theme via React Native Stylesheet
const styles = StyleSheet.create({
    container: {
        flexGrow: 1, // Ensures the background color covers the whole screen even if items don't
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#f5f5f5",
        paddingVertical: 40,
    },
    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: 24, // React Native supports gap in flexbox now!
        paddingHorizontal: 16,
    },
    card: {
        width: 280,
        height: 320,
        backgroundColor: "#ffffff",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        borderRadius: 12,
        
        // iOS Shadows (MUI Elevation equivalent)
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        // Android Shadows
        elevation: 3,
    },
    avatar: {
        width: 120,
        height: 120,
        borderRadius: 60, // Half of width/height to make it a perfect circle
        marginBottom: 16,
        backgroundColor: "#e0e0e0", // Shows briefly while loading
    },
    cardContent: {
        alignItems: "center",
    },
    title: {
        fontSize: 20,
        fontWeight: "600",
        color: "#333333",
        marginBottom: 4,
        textAlign: "center",
    },
    subtitle: {
        fontSize: 14,
        color: "#666666",
        textAlign: "center",
    },
});