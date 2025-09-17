import React, { createContext, useContext, useEffect, useState } from "react";
import { Alert, PermissionsAndroid, Platform } from "react-native";
import Geolocation from "@react-native-community/geolocation";

const WEATHER_API_KEY = "1d2c4b4e7893cbb7f2b516a0892c2c84";
const NEWS_API_KEY = "b80d842ad9d34d4a8e30cebabf761b90";

type WeatherNewsContextType = {
weather: any;
  forecast: any[];
  news: any[];
  filteredNews: any[];
  loading: boolean;
  unit: "C" | "F";              
  setUnit: (unit: "C" | "F") => void; 
  categories: string[];        
  setCategories: (cats: string[]) => void; 
};

const WeatherNewsContext = createContext<WeatherNewsContextType | undefined>(
  undefined
);

export const WeatherNewsProvider = ({ children }: { children: React.ReactNode }) => {
  const [weather, setWeather] = useState<any>(null);
  const [forecast, setForecast] = useState<any[]>([]);
  const [news, setNews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
    const [unit, setUnit] = useState<"C" | "F">("C");  
  const [categories, setCategories] = useState<string[]>(["technology"]);

  useEffect(() => {
    const requestLocationPermission = async () => {
      if (Platform.OS === "android") {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert("Location permission denied");
          return false;
        }
      }
      return true;
    };

    const fetchWeather = async (latitude: number, longitude: number) => {
      try {
        const weatherRes = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${WEATHER_API_KEY}`
        );
        const weatherData = await weatherRes.json();
        setWeather(weatherData);

        const forecastRes = await fetch(
          `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&units=metric&appid=${WEATHER_API_KEY}`
        );
        const forecastData = await forecastRes.json();
        const dailyForecast = forecastData.list.filter((item: any) =>
          item.dt_txt.includes("12:00:00")
        );
        setForecast(dailyForecast);
      } catch (err) {
        console.error("Error fetching weather:", err);
      } finally {
        setLoading(false);
      }
    };

    const fetchNews = async () => {
      try {
        const response = await fetch(
          `https://newsapi.org/v2/top-headlines?country=us&apiKey=${NEWS_API_KEY}`
        );
        const data = await response.json();
        setNews(data.articles || []);
      } catch (err) {
        console.error("Error fetching news:", err);
      }
    };

    const getLocationAndFetch = async () => {
      const hasPermission = await requestLocationPermission();
      if (!hasPermission) return;

      Geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          fetchWeather(latitude, longitude);
          fetchNews();
        },
        (error) => {
          console.error("Geolocation error:", error);
          setLoading(false);
        },
        { enableHighAccuracy: false, timeout: 30000, maximumAge: 10000 }
      );
    };

    getLocationAndFetch();
  }, []);

  // Weather-based news filtering
  // Weather-based & category-based news filtering
const getFilteredNews = () => {
  if (!weather || news.length === 0) return [];

  const temp = weather.main.temp;
  let keywords: string[] = [];

  if (temp < 10) {
    keywords = ["death", "crisis", "loss", "depression", "down", "struggle"];
  } else if (temp > 25) {
    keywords = ["fear", "attack", "danger", "threat", "panic", "violence"];
  } else {
    keywords = [
      "win",
      "success",
      "joy",
      "happiness",
      "celebration",
      "growth",
      "positive",
    ];
  }

  // Filter news by weather keywords
  let filtered = news.filter((article) => {
    const text =
      (article.title || "").toLowerCase() +
      " " +
      (article.description || "").toLowerCase();
    return keywords.some((kw) => text.includes(kw.toLowerCase()));
  });

  // Further filter by selected categories
  if (categories.length > 0) {
    filtered = filtered.filter((article) =>
      categories.some((cat) =>
        (article.title || "")
          .toLowerCase()
          .includes(cat.toLowerCase())
      )
    );
  }

  return filtered.length > 0 ? filtered : news.slice(0, 5);
};


  return (
    <WeatherNewsContext.Provider
      value={{
        weather,
        forecast,
        news,
        filteredNews: getFilteredNews(),
        loading,
        unit,
        setUnit,
        categories,
        setCategories,
      }}
    >
      {children}
    </WeatherNewsContext.Provider>
  );
};

// Hook for easy usage
export const useWeatherNews = () => {
  const context = useContext(WeatherNewsContext);
  if (!context) {
    throw new Error("useWeatherNews must be used within a WeatherNewsProvider");
  }
  return context;
};
