// services/api.js
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configuration de l'API
const API_URL = 'http://192.168.1.19:3000/api'; // Changez selon votre configuration
// Pour Android Emulator: http://10.0.2.2:3000/api
// Pour iOS Simulator: http://localhost:3000/api
// Pour appareil physique: http://192.168.1.105:3000/api

// ========================================
// GESTION DU TOKEN
// ========================================
const getToken = async () => {
  try {
    return await AsyncStorage.getItem('token');
  } catch (error) {
    console.error('Erreur récupération token:', error);
    return null;
  }
};

const setToken = async (token) => {
  try {
    await AsyncStorage.setItem('token', token);
  } catch (error) {
    console.error('Erreur sauvegarde token:', error);
  }
};

const removeToken = async () => {
  try {
    await AsyncStorage.removeItem('token');
  } catch (error) {
    console.error('Erreur suppression token:', error);
  }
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
    },
  };

  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    console.log(`🔗 API Request: ${API_URL}${endpoint}`);
    console.log('📋 Config:', { method: config.method || 'GET', headers: config.headers });
    
    const response = await fetch(`${API_URL}${endpoint}`, config);
    
    console.log(`📊 Response Status: ${response.status} ${response.statusText}`);
    
    const data = await response.json();
    console.log('📄 Response Data:', data);

    if (!response.ok) {
      console.error(`❌ API Error ${response.status}:`, data);
      throw new Error(data.error || `Erreur serveur (${response.status})`);
    }

    return data;
  } catch (error) {
    console.error('❌ API Request Failed:', error);
    console.error('🔍 Endpoint:', endpoint);
    console.error('🔍 URL:', `${API_URL}${endpoint}`);
    throw error;
  }
};

// ========================================
// AUTH API
// ========================================
export const authAPI = {
  // Inscription
  register: async (userData) => {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    return data;
  },

  // Connexion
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

  // Déconnexion
  logout: async () => {
    await removeToken();
    await AsyncStorage.removeItem('user');
  },

  // Utilisateur connecté
  getCurrentUser: async () => {
    try {
      const userStr = await AsyncStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      return null;
    }
  },
};

// ========================================
// PATIENT API
// ========================================
export const patientAPI = {

  uploadPhoto: async (formData) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const API_BASE = '192.168.79.128:3000'; // Sans /api
      
      console.log('📸 Uploading photo...');
      
      const response = await fetch(`${API_BASE}/api/patients/upload-photo`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          // Ne pas mettre 'Content-Type' pour FormData, il sera automatiquement défini
        },
        body: formData,
      });

      console.log('📊 Upload Response Status:', response.status);
      
      const data = await response.json();
      console.log('📄 Upload Response Data:', data);

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de l\'upload de la photo');
      }

      return data;
    } catch (error) {
      console.error('❌ Erreur upload photo:', error);
      throw error;
    }
  },

  // Profil
  getProfile: async () => {
    return await apiRequest('/patient/profil');
  },


  updateProfile: async (profileData) => {
    return await apiRequest('/patient/profil', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  },

  updateField: async (field, value) => {
    return await apiRequest('/patient/field', {
      method: 'PATCH',
      body: JSON.stringify({ field, value }),
    });
  },

  // Données médicales
  getDonneesMedicales: async () => {
    return await apiRequest('/patient/donnees-medicales');
  },

  // Allergies
  getAllergies: async () => {
    return await apiRequest('/patient/allergies');
  },

  addAllergie: async (allergie) => {
    return await apiRequest('/patient/allergies', {
      method: 'POST',
      body: JSON.stringify(allergie),
    });
  },

  // Vaccins
  getVaccins: async () => {
    return await apiRequest('/patient/vaccins');
  },

  addVaccin: async (vaccin) => {
    return await apiRequest('/patient/vaccins', {
      method: 'POST',
      body: JSON.stringify(vaccin),
    });
  },

  // Consultations
  getConsultations: async () => {
    return await apiRequest('/patient/consultations');
  },

  addConsultation: async (consultation) => {
    return await apiRequest('/patient/consultations', {
      method: 'POST',
      body: JSON.stringify(consultation),
    });
  },

  // Ordonnances
  getOrdonnances: async () => {
    return await apiRequest('/patient/ordonnances');
  },

  // Médicaments en cours
  getMedicaments: async () => {
    return await apiRequest('/patient/medicaments');
  },

  // Opérations
  getOperations: async () => {
    return await apiRequest('/patient/operations');
  },

  // Contacts d'urgence
  getContactsUrgence: async () => {
    return await apiRequest('/patient/contacts-urgence');
  },

  // Assurances
  getAssurances: async () => {
    return await apiRequest('/patient/assurances');
  },

  // Carnet complet
  getCarnetComplet: async () => {
    return await apiRequest('/patient/carnet-complet');
  },

  // Recherche
  search: async (query) => {
    return await apiRequest(`/patient/search?query=${encodeURIComponent(query)}`);
  },
};

// ========================================
// EXPORT PAR DÉFAUT
// ========================================
export default {
  auth: authAPI,
  patient: patientAPI,
};