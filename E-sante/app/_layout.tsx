import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <Stack>
        <Stack.Screen name="splash"               options={{ headerShown: false }} />
        <Stack.Screen name="onboarding"           options={{ headerShown: false }} />
        <Stack.Screen name="auth/login"           options={{ headerShown: false }} />
        <Stack.Screen name="auth/inscription"     options={{ headerShown: false }} />
        <Stack.Screen name="home"                 options={{ headerShown: false }} />
        <Stack.Screen name="carnet"               options={{ headerShown: false }} />
        <Stack.Screen name="consultations"        options={{ headerShown: false }} />
        <Stack.Screen name="consultation-details" options={{ headerShown: false }} />
        <Stack.Screen name="ordonnances"          options={{ headerShown: false }} />
        <Stack.Screen name="patient-info"         options={{ headerShown: false }} />
        <Stack.Screen name="pdf-viewer"           options={{ headerShown: false }} />
        <Stack.Screen name="cni-view"             options={{ headerShown: false }} />
      </Stack>
    </SafeAreaProvider>
  );
}
