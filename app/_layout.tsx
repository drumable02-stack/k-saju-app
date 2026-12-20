import { SafeAreaProvider } from "react-native-safe-area-context";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
export default function Layout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "#0E1015" },
          headerStyle: { backgroundColor: "#151821" },
          headerTintColor: "#F5F2EA",
        }}
      />
    </SafeAreaProvider>
  );
}
