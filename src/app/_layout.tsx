import { useColorScheme } from "@/hooks/use-color-scheme";
import { useTheme } from "@/hooks/use-theme";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import { Platform } from "react-native";
import { StatusBar } from "expo-status-bar";
import "../global.css";
import "../safe-area.css";

// SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const theme = useTheme();
  const baseTheme = colorScheme === "dark" ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      background: theme.paper,
      card: theme.panel,
      text: theme.textPrimary,
      border: theme.border,
      primary: theme.orange,
    },
  };

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: Platform.OS !== "web",
          headerStyle: {
            backgroundColor: theme.panel,
          },
          headerTintColor: theme.textPrimary,
          contentStyle: Platform.select({
            web: {
              flex: 1,
              width: "100%",
              backgroundColor: theme.paper,
            },
            default: { backgroundColor: theme.paper },
          }),
        }}
      >
        <Stack.Screen name="index" options={{ title: "Home" }} />
        <Stack.Screen name="config" options={{ title: "Config" }} />
      </Stack>
    </ThemeProvider>
  );
}
