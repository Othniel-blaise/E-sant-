import { SERVER_URL } from '../config';
const BASE = SERVER_URL;
const API = `${BASE}/api`;

export const API_URLS = {
  BASE,
  API,

  AUTH: {
    LOGIN: `${API}/auth/login`,
    REGISTER: `${API}/auth/register-patient`,
  },

  PATIENT: {
    PROFILE: `${API}/patient/profil`,
    FIELD: `${API}/patient/field`,
    DONNEES_MEDICALES: `${API}/patient/donnees-medicales`,
    ALLERGIES: `${API}/patient/allergies`,
    VACCINS: `${API}/patient/vaccins`,
    CONSULTATIONS: `${API}/patient/consultations`,
    ORDONNANCES: `${API}/patient/ordonnances`,
    MEDICAMENTS: `${API}/patient/medicaments`,
    OPERATIONS: `${API}/patient/operations`,
    CONTACTS_URGENCE: `${API}/patient/contacts-urgence`,
    ASSURANCES: `${API}/patient/assurances`,
    CARNET_COMPLET: `${API}/patient/carnet-complet`,
    UPLOAD_PHOTO: `${BASE}/api/patient/upload-photo`,
  },

  DOCUMENTS: {
    UPLOAD: `${API}/documents/upload`,
    BY_PATIENT: (patientId) => `${API}/documents/patient/${patientId}`,
    BY_ID: (documentId) => `${API}/documents/${documentId}`,
  },

  TEST: `${API}/test`,
};

export const API_URL = API;
export const API_SERVER = BASE;

export default API_URLS;
