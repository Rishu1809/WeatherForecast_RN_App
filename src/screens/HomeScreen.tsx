import React from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Linking, ActivityIndicator } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "./../types/index";
import { useWeatherNews } from "../context/AppContext";

type HomeScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  "HomeScreen"
>;

const HomeScreen = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();
 const { weather, forecast, filteredNews, loading, unit } = useWeatherNews();

 const convertTemp = (temp: number) => {
  return unit === "F"
    ? `${Math.round((temp * 9) / 5 + 32)}°F`
    : `${Math.round(temp)}°C`;
};

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#4a90e2" />
        <Text>Fetching data...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {weather && (
        <View style={styles.weatherBox}>
          <Text style={styles.weatherTitle}>Today's Weather</Text>
          <Text style={styles.weatherInfo}>
            {weather.weather[0].main} | {convertTemp(weather.main.temp)}
          </Text>
          <Text style={styles.weatherSub}>
            Humidity: {weather.main.humidity}% | Wind: {weather.wind.speed} km/h
          </Text>
        </View>
      )}

      {/* Forecast */}
      <Text style={styles.sectionTitle}>5-Day Forecast</Text>
      {forecast.map((day, index) => (
        <View key={index} style={styles.card}>
        <Text style={styles.cardText}>
  {new Date(day.dt_txt).toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  })}
  : {convertTemp(day.main.temp)} | {day.weather[0].main}
</Text>

        </View>
      ))}

      {/* Weather-based news */}
      <Text style={styles.sectionTitle}>Weather-Based News</Text>
      {filteredNews.map((article, index) => (
        <TouchableOpacity
          key={index}
          style={styles.card}
          onPress={() => Linking.openURL(article.url)}
        >
          <Text style={styles.newsHeadline}>{article.title}</Text>
          {article.description && (
            <Text style={styles.newsDescription}>{article.description}</Text>
          )}
        </TouchableOpacity>
      ))}

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("SettingsScreen")}
      >
        <Text style={styles.buttonText}>Go to Settings ⚙️</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#f5f6fa" },
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
  weatherBox: {
    backgroundColor: "#4a90e2",
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
  },
  weatherTitle: { fontSize: 20, fontWeight: "bold", color: "#fff" },
  weatherInfo: { fontSize: 18, marginTop: 8, color: "#fff" },
  weatherSub: { fontSize: 14, marginTop: 4, color: "#e0e0e0" },
  sectionTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
  card: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    elevation: 2,
  },
  cardText: { fontSize: 16 },
  newsHeadline: { fontSize: 16, fontWeight: "bold" },
  newsDescription: { fontSize: 14, color: "#555", marginTop: 4 },
  button: {
    backgroundColor: "#4a90e2",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 20,
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
