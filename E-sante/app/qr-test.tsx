// app/qr-test.tsx
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { getSupportedPatientQrLink } from '../services/qr';

export default function QRTestScreen() {
  const router = useRouter();
  const demoPatientId = '123';

  // Différents types de liens pour tester
  const qrLinks = [
    {
      title: 'Lien Web (Production)',
      value: getSupportedPatientQrLink(demoPatientId, { preferred: 'web' }),
      description: 'Lien web vers la page patient'
    },
    {
      title: 'Lien App (Développement)',
      value: getSupportedPatientQrLink(demoPatientId, { preferred: 'app' }),
      description: 'Lien deep link vers l\'app'
    },
    {
      title: 'Lien Local',
      value: getSupportedPatientQrLink(demoPatientId, { preferred: 'local' }),
      description: 'Lien local pour développement'
    },
    {
      title: 'Données JSON',
      value: JSON.stringify({
        id: '123',
        nom: 'Dupont',
        prenom: 'Jean',
        email: 'jean.dupont@email.com'
      }),
      description: 'Données brutes du patient'
    }
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Test QR Code</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.content}>
        {qrLinks.map((link, index) => (
          <View key={index} style={styles.qrCard}>
            <Text style={styles.cardTitle}>{link.title}</Text>
            <Text style={styles.cardDescription}>{link.description}</Text>
            
            <View style={styles.qrContainer}>
              <QRCode
                value={link.value ?? ''}
                size={150}
                backgroundColor="white"
                color="black"
              />
            </View>
            
            <Text style={styles.qrValue} numberOfLines={2}>
              {link.value}
            </Text>
          </View>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  header: {
    backgroundColor: '#17A2B8',
    paddingVertical: 15,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  placeholder: {
    width: 34,
  },
  content: {
    padding: 20,
  },
  qrCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 5,
  },
  cardDescription: {
    fontSize: 14,
    color: '#7F8C8D',
    marginBottom: 15,
    textAlign: 'center',
  },
  qrContainer: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  qrValue: {
    fontSize: 12,
    color: '#7F8C8D',
    textAlign: 'center',
    fontFamily: 'monospace',
  },
});
