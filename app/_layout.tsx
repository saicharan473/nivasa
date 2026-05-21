import { Stack } from "expo-router";
import { AppProvider } from "./context/AppContext";
import { StatusBar } from "expo-status-bar";
import { AuthModal } from "./components/AuthModal";

if (typeof globalThis.fetch === 'undefined') {
  // @ts-ignore
  globalThis.fetch = fetch;
}

export default function RootLayout() {
  return (
    <AppProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="property/[id]" options={{ presentation: 'card' }} />
      </Stack>
      <AuthModal />
    </AppProvider>
  );
}
