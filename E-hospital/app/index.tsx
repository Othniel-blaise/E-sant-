import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useRouter } from 'expo-router';
import { loadSession } from '../services/session';

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    loadSession().then((hasSession) => {
      if (hasSession) {
        router.replace('/Tableau_bord');
      } else {
        router.replace('/auth/H_Login');
      }
    });
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1e3a8a' }}>
      <ActivityIndicator size="large" color="#10b981" />
    </View>
  );
}
