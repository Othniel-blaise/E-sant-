// services/qr.js
// Utilitaire pour construire une valeur de QR Code contenant un patientId

import { Platform } from 'react-native';

function getWebBaseUrl() {
  const envUrl = process.env.EXPO_PUBLIC_WEB_URL;
  return envUrl && envUrl.length > 0 ? envUrl : 'https://e-carnet.app';
}

function getLocalBaseUrl() {
  const envUrl = process.env.EXPO_PUBLIC_LOCAL_URL;
  return envUrl && envUrl.length > 0 ? envUrl : 'http://localhost:3000';
}

function getAppScheme() {
  const envScheme = process.env.EXPO_PUBLIC_SCHEME;
  // Default to the app.json scheme ("esante") if not provided
  return envScheme && envScheme.length > 0 ? envScheme : 'esante';
}

export function getSupportedPatientQrLink(patientId, options = {}) {
  if (!patientId) {
    return null;
  }

  const preferred = options.preferred || 'auto'; // 'web' | 'app' | 'local' | 'auto'
  const scheme = options.scheme || getAppScheme();

  if (preferred === 'web') {
    return `${getWebBaseUrl()}/patient-info?patientId=${encodeURIComponent(patientId)}`;
  }

  if (preferred === 'local') {
    return `${getLocalBaseUrl()}/patient-info?patientId=${encodeURIComponent(patientId)}`;
  }

  if (preferred === 'app') {
    return `${scheme}://patient-info?patientId=${encodeURIComponent(patientId)}`;
  }

  // Auto: privilégier deep link sur mobile, web URL ailleurs
  if (Platform.OS === 'ios' || Platform.OS === 'android') {
    return `${scheme}://patient-info?patientId=${encodeURIComponent(patientId)}`;
  }

  return `${getWebBaseUrl()}/patient-info?patientId=${encodeURIComponent(patientId)}`;
}

// Lien deep link ciblé E-hopital avec payload opaque encodé
export function getEHopitalDeepLink(patientId) {
  if (!patientId) {
    return null;
  }
  const payload = {
    pid: String(patientId),
    ts: Date.now(),
    v: 1,
  };
  const token = encodeURIComponent(JSON.stringify(payload));
  const hospitalScheme = process.env.EXPO_PUBLIC_HOSPITAL_SCHEME && process.env.EXPO_PUBLIC_HOSPITAL_SCHEME.length > 0
    ? process.env.EXPO_PUBLIC_HOSPITAL_SCHEME
    : 'ehospital';
  return `${hospitalScheme}://patient-info?token=${token}`;
}

// Lien deep link vers la création/fiche de consultation dans E-hospital
export function getEHopitalConsultationDeepLink(patientId) {
  if (!patientId) {
    return null;
  }
  const hospitalScheme = process.env.EXPO_PUBLIC_HOSPITAL_SCHEME && process.env.EXPO_PUBLIC_HOSPITAL_SCHEME.length > 0
    ? process.env.EXPO_PUBLIC_HOSPITAL_SCHEME
    : 'ehospital';
  return `${hospitalScheme}://consultation?patientId=${encodeURIComponent(String(patientId))}`;
}


