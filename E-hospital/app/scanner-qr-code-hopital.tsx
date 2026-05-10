import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
  Animated,
  Dimensions,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import type { BarcodeScanningResult } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { request } from '../services/api';
import { getToken } from '../services/session';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');
const SCAN_AREA_SIZE = width * 0.7;

export default function ScannerQRCode() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);
  const [accessGranted, setAccessGranted] = useState(false);
  const [lastPatientId, setLastPatientId] = useState<string | null>(null);
  const scanLineAnim = useState(new Animated.Value(0))[0];
  const cornerAnim = useState(new Animated.Value(1))[0];

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanLineAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(scanLineAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(cornerAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(cornerAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const extractPatientId = (payload: string): string | null => {
    try {
      const asJson = JSON.parse(payload);
      if (asJson?.patientId) return String(asJson.patientId);
    } catch {}
    try {
      const url = new URL(payload);
      const pid = url.searchParams.get('patientId') || url.searchParams.get('pid');
      if (pid) return pid;
    } catch {}
    const match = payload.match(/(?:patient:|esante:patient:)(\d+)/i);
    if (match?.[1]) return match[1];
    return null;
  };

  const handleBarCodeScanned = async ({ type, data }: BarcodeScanningResult) => {
    setScanned(true);
    console.log(`Code scanné: ${data}`);
    const pid = extractPatientId(String(data));
    const token = getToken();
    if (!pid || !token) {
      setAccessDenied(true);
      return;
    }
    try {
      await request('/api/hopital/consultations', 'POST', { patient_id: Number(pid) }, token);
      await request(`/api/hopital/patients/${pid}`, 'GET', undefined, token);
      setAccessDenied(false);
      setAccessGranted(true);
      setLastPatientId(String(pid));
      // Ouvrir automatiquement le dossier patient
      router.push({ pathname: '/dossier-patient', params: { patientId: String(pid) } });
    } catch (e) {
      setAccessDenied(true);
      setAccessGranted(false);
    }
  };

  const handleRetry = () => {
    setScanned(false);
    setAccessDenied(false);
    setAccessGranted(false);
    setLastPatientId(null);
  };

  const scanLineTranslateY = scanLineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, SCAN_AREA_SIZE - 4],
  });

  if (!permission) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Demande d'accès à la caméra...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Pas d'accès à la caméra</Text>
        <TouchableOpacity style={{ marginTop: 12 }} onPress={requestPermission}>
          <Text style={[styles.text, { textDecorationLine: 'underline' }]}>Autoriser</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>SCANNER QR CODE</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.cameraContainer}>
        <CameraView
          style={styles.camera}
          facing="back"
          onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        >
          <View style={styles.overlay}>
            <View style={styles.overlayTop} />
            <View style={styles.overlayMiddle}>
              <View style={styles.overlaySide} />
              <View style={styles.scanArea}>
                <Animated.View style={[styles.corner, styles.cornerTopLeft, { transform: [{ scale: cornerAnim }] }]} />
                <Animated.View style={[styles.corner, styles.cornerTopRight, { transform: [{ scale: cornerAnim }] }]} />
                <Animated.View style={[styles.corner, styles.cornerBottomLeft, { transform: [{ scale: cornerAnim }] }]} />
                <Animated.View style={[styles.corner, styles.cornerBottomRight, { transform: [{ scale: cornerAnim }] }]} />
                {!scanned && (
                  <Animated.View
                    style={[
                      styles.scanLine,
                      {
                        transform: [{ translateY: scanLineTranslateY }],
                      },
                    ]}
                  />
                )}
              </View>
              <View style={styles.overlaySide} />
            </View>
            <View style={styles.overlayBottom} />
          </View>
        </CameraView>
      </View>

      <View style={styles.flashlightContainer}>
        <TouchableOpacity style={styles.flashlightButton}>
          <View style={styles.flashlightIcon}>
            <Ionicons name="flashlight" size={28} color="#ffffff" />
          </View>
        </TouchableOpacity>
      </View>

      {accessDenied && (
        <View style={styles.accessDeniedContainer}>
          <View style={styles.accessDeniedCard}>
            <Text style={styles.accessDeniedTitle}>ACCÈS REFUÉ –</Text>
            <Text style={styles.accessDeniedText}>
              – Vous n'êtes pas authorisé à{ '\n' }consulter ce dossier.
            </Text>
          </View>
        </View>
      )}

      {accessGranted && (
        <View style={styles.accessGrantedContainer}>
          <View style={styles.accessGrantedCard}>
            <Text style={styles.accessGrantedTitle}>ACCÈS AUTORISÉ</Text>
            <Text style={styles.accessGrantedText}>
              Consultation créée/validée. Vous pouvez poursuivre.
            </Text>
          </View>
        </View>
      )}

      <View style={styles.instructionsContainer}>
        <Text style={styles.instructionsText}>
          Visez le QR code du patient
        </Text>
        {scanned && (
          <TouchableOpacity 
            style={styles.retryButton}
            onPress={handleRetry}
          >
            <Text style={styles.retryButtonText}>Scanner à nouveau</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#1e3a8a',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1e3a8a',
  },
  text: {
    color: '#ffffff',
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#2c5282',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    letterSpacing: 1,
  },
  placeholder: {
    width: 40,
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  overlayTop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  overlayMiddle: {
    flexDirection: 'row',
    height: SCAN_AREA_SIZE,
  },
  overlaySide: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  scanArea: {
    width: SCAN_AREA_SIZE,
    height: SCAN_AREA_SIZE,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderColor: '#4ade80',
    borderWidth: 4,
  },
  cornerTopLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
    borderTopLeftRadius: 8,
  },
  cornerTopRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
    borderTopRightRadius: 8,
  },
  cornerBottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
    borderBottomLeftRadius: 8,
  },
  cornerBottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    borderBottomRightRadius: 8,
  },
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: '#4ade80',
    shadowColor: '#4ade80',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
  },
  overlayBottom: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  flashlightContainer: {
    position: 'absolute',
    top: 120,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  flashlightButton: {
    width: 64,
    height: 64,
  },
  flashlightIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#10b981',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
  },
  accessDeniedContainer: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 120,
    alignItems: 'center',
  },
  accessDeniedCard: {
    backgroundColor: '#7f1d1d',
    borderRadius: 12,
    padding: 24,
    width: '100%',
    alignItems: 'center',
  },
  accessDeniedTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
    textAlign: 'center',
  },
  accessDeniedText: {
    fontSize: 15,
    color: '#ffffff',
    textAlign: 'center',
    lineHeight: 22,
  },
  accessGrantedContainer: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 120,
    alignItems: 'center',
  },
  accessGrantedCard: {
    backgroundColor: '#064e3b',
    borderRadius: 12,
    padding: 24,
    width: '100%',
    alignItems: 'center',
  },
  accessGrantedTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
    textAlign: 'center',
  },
  accessGrantedText: {
    fontSize: 15,
    color: '#d1fae5',
    textAlign: 'center',
    lineHeight: 22,
  },
  instructionsContainer: {
    backgroundColor: '#ffffff',
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  instructionsText: {
    fontSize: 16,
    color: '#1f2937',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 12,
    backgroundColor: '#10b981',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
});


