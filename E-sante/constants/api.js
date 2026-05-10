

// Configuration de base
const API_BASE_URL = 'http://192.168.1.23:3000/api';
const API_SERVER_URL = 'http://192.168.1.23:3000'; // Sans /api pour certains endpoints

// URLs des endpoints
export const API_URLS = {
  // Base URLs
  BASE: API_BASE_URL,
  SERVER: API_SERVER_URL,
  
  // Authentification
  AUTH: {
    LOGIN: `${API_BASE_URL}/auth/login`,
    REGISTER: `${API_BASE_URL}/auth/register-patient`,
  },
  
  // Patient
  PATIENT: {
    PROFILE: `${API_BASE_URL}/patient/profil`,
    FIELD: `${API_BASE_URL}/patient/field`,
    UPLOAD_PHOTO: `${API_SERVER_URL}/api/patients/upload-photo`,
    GET_PHOTO: `${API_SERVER_URL}/api/patients/photo`,
  },
  
  // Documents
  DOCUMENTS: {
    UPLOAD: `${API_BASE_URL}/documents/upload`,
    UPLOAD_FILE: `${API_SERVER_URL}/api/documents/upload-file`,
    BY_PATIENT: (patientId) => `${API_BASE_URL}/documents/patient/${patientId}`,
    BY_ID: (documentId) => `${API_BASE_URL}/documents/${documentId}`,
  },
  
  // Test
  TEST: `${API_BASE_URL}/test`,
};

// Export de l'URL de base pour la compatibilité avec l'ancien code
export const API_URL = API_BASE_URL;
export const API_SERVER = API_SERVER_URL;

// Export par défaut
export default API_URLS;
