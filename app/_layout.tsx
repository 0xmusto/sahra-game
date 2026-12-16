import { Stack } from "expo-router";
import "../global.css";
import { AppProviders } from "@/features/AppProviders";

export default function RootLayout() {
  return (
    <AppProviders>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(screens)" options={{ headerShown: false }} />
      </Stack>
    </AppProviders>
  );
}
