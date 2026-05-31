import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, API_SERVER } from '../constants/api';

// ========================================
// GESTION DU TOKEN
// ========================================
const getToken = async () => {
  try {
    return await AsyncStorage.getItem('token');
  } catch {
    return null;
  }
};

const setToken = async (token) => {
  await AsyncStorage.setItem('token', token);
};

const removeToken = async () => {
  await AsyncStorage.removeItem('token');
};

// ========================================
// FONCTION DE REQUÊTE GÉNÉRIQUE
// ========================================
const apiRequest = async (endpoint, options = {}) => {
  const token = await getToken();

  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  };

  const response = await fetch(`${API_URL}${endpoint}`, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || `Erreur serveur (${response.status})`);
  }

  return data;
};

// ========================================
// AUTH API
// ========================================
export const authAPI = {
  register: (userData) =>
    apiRequest('/auth/register-patient', { method: 'POST', body: JSON.stringify(userData) }),

  login: async (email, password) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (data.token) {
      await setToken(data.token);
      await AsyncStorage.setItem('user', JSON.stringify(data.user));
    }
    return data;
  },

  logout: async () => {
    await removeToken();
    await AsyncStorage.removeItem('user');
  },

  getCurrentUser: async () => {
    try {
      const str = await AsyncStorage.getItem('user');
      return str ? JSON.parse(str) : null;
    } catch {
      return null;
    }
  },
};

// ========================================
// PATIENT API
// ========================================
export const patientAPI = {
  uploadPhoto: async (formData) => {
    const token = await getToken();
    const response = await fetch(`${API_SERVER}/api/patient/upload-photo`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Erreur lors de l'upload de la photo");
    return data;
  },

  getProfile: () => apiRequest('/patient/profil'),
  updateProfile: (profileData) =>
    apiRequest('/patient/profil', { method: 'PUT', body: JSON.stringify(profileData) }),
  updateField: (field, value) =>
    apiRequest('/patient/field', { method: 'PATCH', body: JSON.stringify({ field, value }) }),

  getDonneesMedicales: () => apiRequest('/patient/donnees-medicales'),

  getAllergies: () => apiRequest('/patient/allergies'),
  addAllergie: (allergie) =>
    apiRequest('/patient/allergies', { method: 'POST', body: JSON.stringify(allergie) }),

  getVaccins: () => apiRequest('/patient/vaccins'),
  addVaccin: (vaccin) =>
    apiRequest('/patient/vaccins', { method: 'POST', body: JSON.stringify(vaccin) }),

  getConsultations: () => apiRequest('/patient/consultations'),
  addConsultation: (consultation) =>
    apiRequest('/patient/consultations', { method: 'POST', body: JSON.stringify(consultation) }),

  getOrdonnances: () => apiRequest('/patient/ordonnances'),

  getMedicaments: () => apiRequest('/patient/medicaments'),

  getOperations: () => apiRequest('/patient/operations'),

  getContactsUrgence: () => apiRequest('/patient/contacts-urgence'),

  getAssurances: () => apiRequest('/patient/assurances'),

  getCarnetComplet: () => apiRequest('/patient/carnet-complet'),

  search: (query) => apiRequest(`/patient/search?query=${encodeURIComponent(query)}`),
};

// ========================================
// DOCUMENT API
// ========================================
export const documentAPI = {

  getPatientDocuments: (patientId) =>
    apiRequest(`/documents/patient/${patientId}`),

  uploadDocument: async (patientId, type, sousType, nom, fileUri, mimeType, fileSize) => {
    const token = await getToken();
    const ext = fileUri.split('.').pop();

    const formData = new FormData();
    formData.append('file', {
      uri: fileUri,
      name: `${type}_${sousType}_${Date.now()}.${ext}`,
      type: mimeType || `image/${ext}`,
    });
    formData.append('patient_id', String(patientId));
    formData.append('type', type);
    formData.append('sous_type', sousType);
    formData.append('nom', nom);
    if (fileSize) formData.append('taille_fichier', String(fileSize));

    const response = await fetch(`${API_URL}/documents/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Erreur upload');
    return data;
  },

  deleteDocument: (documentId) =>
    apiRequest(`/documents/${documentId}`, { method: 'DELETE' }),
};

export default { auth: authAPI, patient: patientAPI, document: documentAPI };
