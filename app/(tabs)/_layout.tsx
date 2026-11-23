import { Tabs } from "expo-router";
import { Home, Settings } from "lucide-react-native";
import { View } from "react-native";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#FFF4E4",
        tabBarInactiveTintColor: "#D9B9A8",
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          marginTop: 2,
        },
        tabBarStyle: {
          position: "absolute",
          left: 20,
          right: 20,
          bottom: 12,
          height: 72,
          backgroundColor: "#3B2428",
          borderRadius: 100,
          borderColor: "#FFFFFF",
          borderWidth: 2,
          borderTopWidth: 2,
          marginHorizontal: 20,
          paddingTop: 8,
          paddingBottom: 8,
          elevation: 10,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ focused, color }) => (
            <View
              style={{
                borderRadius: 14,
                paddingHorizontal: 14,
                paddingVertical: 4,
                backgroundColor: focused
                  ? "rgba(218, 109, 95, 0.3)"
                  : "transparent",
              }}
            >
              <Home color={color} size={20} strokeWidth={2} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ focused, color }) => (
            <View
              style={{
                borderRadius: 14,
                paddingHorizontal: 14,
                paddingVertical: 4,
                backgroundColor: focused
                  ? "rgba(218, 109, 95, 0.3)"
                  : "transparent",
              }}
            >
              <Settings color={color} size={20} strokeWidth={2} />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}
