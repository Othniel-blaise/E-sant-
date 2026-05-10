// app/_layout.tsx
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <Stack>
        {/* Groupe 1: Écrans de démarrage */}
        <Stack.Screen name="splash" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        
        {/* Groupe 2: Authentification */}
        <Stack.Screen name="auth/login" options={{ headerShown: false }} />
        <Stack.Screen name="auth/inscription" options={{ headerShown: false }} />
        
        {/* Groupe 3: Application principale */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} /> 
        <Stack.Screen name="home" options={{ headerShown: false }} />
        
        {/* Groupe 4: Fonctionnalités */}
        <Stack.Screen name="consultations" options={{ headerShown: false, title: 'Consultations' }} />
        
        <Stack.Screen name="ordonnances" options={{ headerShown: false, title: 'Ordonnances' }} />
        <Stack.Screen name="carnet" options={{ headerShown: false, title: 'Carnet de Santé' }} />
        <Stack.Screen name="QRcodeScreen" options={{ headerShown: false, title: 'QR Code' }} />
        <Stack.Screen name="pdf-viewer" options={{ headerShown: false, title: 'PDF' }} />
      </Stack>
    </SafeAreaProvider>
  );
}