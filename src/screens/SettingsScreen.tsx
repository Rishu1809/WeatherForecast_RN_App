import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Switch,
  TouchableOpacity,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "./../types/index";
import { useWeatherNews } from "../context/AppContext";

type SettingsScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  "SettingsScreen"
>;

const SettingsScreen = () => {
   const navigation = useNavigation<SettingsScreenNavigationProp>();
  const { unit, setUnit, categories, setCategories } = useWeatherNews();
  const [notifications, setNotifications] = useState(true);

  const [isCelsius, setIsCelsius] = useState(true); 


   const toggleCategory = (key: string) => {
    if (categories.includes(key)) {
      setCategories(categories.filter((c) => c !== key));
    } else {
      setCategories([...categories, key]);
    }
  };

const handleSave = () => {
  const preferences = {
    notifications,
    unit: isCelsius ? "Celsius" : "Fahrenheit",
    categories: Object.keys(categories).filter(
      (c) => categories[c as keyof typeof categories]
    ),
  };

  console.log("Saved Preferences:", preferences);
  navigation.navigate("HomeScreen", { preferences });
};
  return (
      <View style={styles.container}>
      <Text style={styles.header}>Settings ⚙️</Text>

      {/* Temperature Unit */}
      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>
          Temperature Unit ({unit === "C" ? "Celsius" : "Fahrenheit"})
        </Text>
        <Switch
          value={unit === "C"}
          onValueChange={(val) => setUnit(val ? "C" : "F")}
        />
      </View>

      {/* News Categories */}
      <Text style={styles.subHeader}>News Categories</Text>
      {["technology", "sports", "health", "business"].map((key) => (
        <View key={key} style={styles.settingRow}>
          <Text style={styles.settingLabel}>
            {key.charAt(0).toUpperCase() + key.slice(1)}
          </Text>
          <Switch
            value={categories.includes(key)}
            onValueChange={() => toggleCategory(key)}
          />
        </View>
      ))}

        <TouchableOpacity style={styles.button} onPress={handleSave}>
        <Text style={styles.buttonText}>Save Preferences</Text>
       </TouchableOpacity>
    </View>
  );
};

export default SettingsScreen;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f5f6fa" },
  header: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  subHeader: { fontSize: 18, fontWeight: "600", marginTop: 20, marginBottom: 10 },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 12,
  },
  settingLabel: { fontSize: 16 },
  button: {
    backgroundColor: "#4a90e2",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 30,
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
