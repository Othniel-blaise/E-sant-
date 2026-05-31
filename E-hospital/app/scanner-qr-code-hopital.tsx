import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, StatusBar,
  SafeAreaView, Animated, Dimensions, ActivityIndicator, ScrollView,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import type { BarcodeScanningResult } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { request } from '../services/api';
import { getToken } from '../services/session';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');
const SCAN_AREA = width * 0.7;

type Patient = {
  patient_id: number;
  nom: string;
  prenom: string;
  date_naissance?: string | null;
  sexe?: string | null;
  groupe_sanguin?: string | null;
};

type Allergie = {
  id: number;
  allergene: string;
  gravite: string | null;
};

// ── Calcul de l'âge ──────────────────────────────────────────────────────────
function calcAge(dob?: string | null): string {
  if (!dob) return '—';
  const diff = Date.now() - new Date(dob).getTime();
  const age = Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
  return `${age} ans`;
}

export default function ScannerQRCode() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned,    setScanned]    = useState(false);
  const [loading,    setLoading]    = useState(false);
  const [patient,    setPatient]    = useState<Patient | null>(null);
  const [allergies,  setAllergies]  = useState<Allergie[]>([]);
  const [error,      setError]      = useState<string | null>(null);

  // Animations caméra
  const scanLineAnim = useState(new Animated.Value(0))[0];
  const cornerAnim   = useState(new Animated.Value(1))[0];

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanLineAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(scanLineAnim, { toValue: 0, duration: 2000, useNativeDriver: true }),
      ])
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(cornerAnim, { toValue: 1.1, duration: 1000, useNativeDriver: true }),
        Animated.timing(cornerAnim, { toValue: 1,   duration: 1000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // ── Extraction du patientId depuis le QR ────────────────────────────────────
  const extractPatientId = (payload: string): string | null => {
    try {
      const j = JSON.parse(payload);
      if (j?.patientId) return String(j.patientId);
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

  // ── Scan QR : identifier uniquement, pas de consultation ────────────────────
  const handleBarCodeScanned = async ({ data }: BarcodeScanningResult) => {
    if (scanned) return;
    setScanned(true);
    setError(null);

    const pid = extractPatientId(String(data));
    const token = getToken();

    if (!pid || !token) {
      setError('QR code invalide ou session expirée.');
      return;
    }

    setLoading(true);
    try {
      // Récupère les infos patient + allergies
      const [patientData, allergData] = await Promise.all([
        request<Patient>(`/api/hopital/patients/${pid}`, 'GET', undefined, token),
        request<Allergie[]>(`/api/hopital/patient/${pid}/allergies`, 'GET', undefined, token),
      ]);
      setPatient(patientData);
      setAllergies(allergData);
    } catch {
      setError('Patient introuvable ou erreur réseau.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setScanned(false);
    setPatient(null);
    setAllergies([]);
    setError(null);
    setLoading(false);
  };

  const patientId = patient?.patient_id;

  // ── Actions ─────────────────────────────────────────────────────────────────
  const goToDossier = () =>
    router.push({ pathname: '/dossier-patient', params: { patientId: String(patientId) } });

  const goToConsultation = () =>
    router.push({ pathname: '/dossier-patient', params: { patientId: String(patientId), openConsult: '1' } });

  const goToPreConsultation = () =>
    router.push({ pathname: '/dossier-patient', params: { patientId: String(patientId), openPreConsult: '1' } });

  // ── Garde caméra ─────────────────────────────────────────────────────────────
  if (!permission) {
    return (
      <View style={styles.center}>
        <Text style={styles.whiteText}>Demande de permission caméra...</Text>
      </View>
    );
  }
  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.whiteText}>Accès caméra refusé</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={requestPermission}>
          <Text style={styles.retryText}>Autoriser</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const scanLineY = scanLineAnim.interpolate({ inputRange: [0, 1], outputRange: [0, SCAN_AREA - 4] });

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>SCANNER QR CODE</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* ══ Vue caméra (cachée quand patient trouvé) ══ */}
      {!patient && !loading && !error && (
        <View style={styles.cameraWrap}>
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
          >
            {/* Overlay avec zone de scan */}
            <View style={StyleSheet.absoluteFill}>
              <View style={styles.overlayTop} />
              <View style={{ flexDirection: 'row', height: SCAN_AREA }}>
                <View style={styles.overlaySide} />
                <View style={{ width: SCAN_AREA }}>
                  {/* Coins */}
                  {(['TL','TR','BL','BR'] as const).map(pos => (
                    <Animated.View key={pos} style={[styles.corner, styles[`corner${pos}`], { transform: [{ scale: cornerAnim }] }]} />
                  ))}
                  {/* Ligne de scan */}
                  {!scanned && (
                    <Animated.View style={[styles.scanLine, { transform: [{ translateY: scanLineY }] }]} />
                  )}
                </View>
                <View style={styles.overlaySide} />
              </View>
              <View style={styles.overlayBottom} />
            </View>
          </CameraView>
        </View>
      )}

      {/* ══ Chargement ══ */}
      {loading && (
        <View style={styles.panel}>
          <ActivityIndicator size="large" color="#10b981" />
          <Text style={styles.panelText}>Identification du patient...</Text>
        </View>
      )}

      {/* ══ Erreur ══ */}
      {error && !loading && (
        <View style={styles.panel}>
          <Ionicons name="close-circle" size={56} color="#ef4444" />
          <Text style={styles.errorTitle}>QR Code non reconnu</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={handleReset}>
            <Text style={styles.retryText}>Scanner à nouveau</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ══ Patient identifié : fiche rapide + actions ══ */}
      {patient && !loading && (
        <ScrollView contentContainerStyle={styles.patientPanel}>

          {/* En-tête succès */}
          <View style={styles.successHeader}>
            <Ionicons name="checkmark-circle" size={32} color="#10b981" />
            <Text style={styles.successTitle}>Patient identifié</Text>
          </View>

          {/* Carte patient */}
          <View style={styles.patientCard}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={40} color="#9ca3af" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.patientName}>
                {patient.prenom} {patient.nom}
              </Text>
              <Text style={styles.patientMeta}>
                {calcAge(patient.date_naissance)}
                {patient.sexe ? ` · ${patient.sexe}` : ''}
                {patient.groupe_sanguin ? ` · Gr. ${patient.groupe_sanguin}` : ''}
              </Text>
              <Text style={styles.patientId}>ID #{patient.patient_id}</Text>
            </View>
          </View>

          {/* Alerte allergies (si présentes) */}
          {allergies.length > 0 && (
            <View style={styles.allergyBanner}>
              <View style={styles.allergyHeader}>
                <Ionicons name="warning" size={20} color="#fff" />
                <Text style={styles.allergyTitle}>
                  ⚠️ {allergies.length} allergie{allergies.length > 1 ? 's' : ''} connue{allergies.length > 1 ? 's' : ''}
                </Text>
              </View>
              {allergies.map((a) => (
                <Text key={a.id} style={styles.allergyItem}>
                  • {a.allergene}{a.gravite ? ` (${a.gravite})` : ''}
                </Text>
              ))}
            </View>
          )}

          {/* Actions */}
          <Text style={styles.actionsTitle}>Que voulez-vous faire ?</Text>

          <TouchableOpacity style={[styles.actionBtn, styles.actionPrimary]} onPress={goToConsultation}>
            <View style={styles.actionIcon}>
              <Ionicons name="medical" size={22} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.actionBtnTitle}>Faire une consultation</Text>
              <Text style={styles.actionBtnSub}>Diagnostic + traitement + ordonnance</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.actionBtn, styles.actionSecondary]} onPress={goToPreConsultation}>
            <View style={[styles.actionIcon, { backgroundColor: '#0891b2' }]}>
              <Ionicons name="thermometer" size={22} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.actionBtnTitle}>Pré-consultation</Text>
              <Text style={styles.actionBtnSub}>Constantes vitales (infirmière)</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.actionBtn, styles.actionNeutral]} onPress={goToDossier}>
            <View style={[styles.actionIcon, { backgroundColor: '#6b7280' }]}>
              <Ionicons name="folder-open" size={22} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.actionBtnTitle}>Voir le dossier</Text>
              <Text style={styles.actionBtnSub}>Historique, antécédents, documents</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#fff" />
          </TouchableOpacity>

          {/* Scanner à nouveau */}
          <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
            <Ionicons name="qr-code-outline" size={18} color="#6b7280" />
            <Text style={styles.resetText}>Scanner un autre patient</Text>
          </TouchableOpacity>

        </ScrollView>
      )}

      {/* Instructions bas d'écran (caméra active) */}
      {!patient && !loading && !error && (
        <View style={styles.instructions}>
          <Text style={styles.instructionsText}>Visez le QR code du patient</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const OVERLAY_COLOR = 'rgba(0,0,0,0.62)';

const styles = StyleSheet.create({
  safe:     { flex: 1, backgroundColor: '#1e3a8a' },
  center:   { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1e3a8a' },
  whiteText:{ color: '#fff', fontSize: 16, textAlign: 'center', margin: 20 },

  header:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, backgroundColor: '#2c5282' },
  backBtn:  { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 17, fontWeight: 'bold', color: '#fff', letterSpacing: 1 },

  cameraWrap: { flex: 1, backgroundColor: '#000' },

  overlayTop:   { flex: 1, backgroundColor: OVERLAY_COLOR },
  overlaySide:  { flex: 1, backgroundColor: OVERLAY_COLOR },
  overlayBottom:{ flex: 1, backgroundColor: OVERLAY_COLOR },

  corner:   { position: 'absolute', width: 56, height: 56, borderColor: '#4ade80', borderWidth: 4 },
  cornerTL: { top: 0, left: 0,  borderRightWidth: 0, borderBottomWidth: 0, borderTopLeftRadius: 8 },
  cornerTR: { top: 0, right: 0, borderLeftWidth: 0,  borderBottomWidth: 0, borderTopRightRadius: 8 },
  cornerBL: { bottom: 0, left: 0,  borderRightWidth: 0, borderTopWidth: 0, borderBottomLeftRadius: 8 },
  cornerBR: { bottom: 0, right: 0, borderLeftWidth: 0,  borderTopWidth: 0, borderBottomRightRadius: 8 },

  scanLine: { position: 'absolute', left: 0, right: 0, height: 3, backgroundColor: '#4ade80', shadowColor: '#4ade80', shadowOpacity: 0.8, shadowRadius: 8 },

  instructions:    { backgroundColor: '#fff', paddingVertical: 18, alignItems: 'center' },
  instructionsText:{ fontSize: 15, color: '#1f2937' },

  // Panneaux
  panel: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32, gap: 16 },
  panelText: { color: '#fff', fontSize: 16, marginTop: 12 },
  errorTitle:{ color: '#fff', fontSize: 20, fontWeight: '700', marginTop: 8 },
  errorText: { color: '#fca5a5', fontSize: 14, textAlign: 'center' },

  retryBtn: { marginTop: 12, backgroundColor: '#10b981', paddingHorizontal: 28, paddingVertical: 14, borderRadius: 12 },
  retryText: { color: '#fff', fontSize: 15, fontWeight: '700' },

  // Fiche patient
  patientPanel: { padding: 20, paddingBottom: 40 },

  successHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  successTitle:  { fontSize: 18, fontWeight: '700', color: '#10b981' },

  patientCard: { backgroundColor: '#fff', borderRadius: 16, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 14 },
  avatar:      { width: 64, height: 64, borderRadius: 32, backgroundColor: '#e5e7eb', justifyContent: 'center', alignItems: 'center' },
  patientName: { fontSize: 20, fontWeight: '700', color: '#1f2937', marginBottom: 4 },
  patientMeta: { fontSize: 14, color: '#6b7280', marginBottom: 2 },
  patientId:   { fontSize: 12, color: '#9ca3af' },

  allergyBanner: { backgroundColor: '#7f1d1d', borderRadius: 12, padding: 14, marginBottom: 20 },
  allergyHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  allergyTitle:  { fontSize: 14, fontWeight: '700', color: '#fff' },
  allergyItem:   { fontSize: 13, color: '#fca5a5', marginLeft: 8, marginBottom: 2 },

  actionsTitle: { fontSize: 15, fontWeight: '700', color: '#fff', marginBottom: 12, opacity: 0.8 },

  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 14, padding: 16, marginBottom: 12 },
  actionPrimary:   { backgroundColor: '#10b981' },
  actionSecondary: { backgroundColor: '#0e7490' },
  actionNeutral:   { backgroundColor: '#374151' },

  actionIcon:    { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  actionBtnTitle:{ fontSize: 15, fontWeight: '700', color: '#fff', marginBottom: 2 },
  actionBtnSub:  { fontSize: 12, color: 'rgba(255,255,255,0.75)' },

  resetBtn:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 8, paddingVertical: 14 },
  resetText: { fontSize: 14, color: '#9ca3af' },
});
