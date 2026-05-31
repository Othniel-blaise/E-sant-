import AsyncStorage from '@react-native-async-storage/async-storage';

type User = {
  id: number;
  email: string;
  role: 'patient' | 'medecin' | 'infirmier' | 'admin';
  nom: string | null;
  prenom: string | null;
  telephone: string | null;
  photo: string | null;
  specialite?: string | null;
  profilRole?: string | null;
};

const TOKEN_KEY = 'hopital_token';
const USER_KEY = 'hopital_user';

// Cache mémoire pour éviter les accès AsyncStorage synchrones
let authToken: string | null = null;
let currentUser: User | null = null;

export async function setAuth(token: string, user: User): Promise<void> {
  authToken = token;
  currentUser = user;
  await AsyncStorage.setItem(TOKEN_KEY, token);
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
}

export async function clearAuth(): Promise<void> {
  authToken = null;
  currentUser = null;
  await AsyncStorage.removeItem(TOKEN_KEY);
  await AsyncStorage.removeItem(USER_KEY);
}

// Charge la session depuis AsyncStorage au démarrage de l'app
export async function loadSession(): Promise<boolean> {
  try {
    const token = await AsyncStorage.getItem(TOKEN_KEY);
    const userStr = await AsyncStorage.getItem(USER_KEY);
    if (token && userStr) {
      authToken = token;
      currentUser = JSON.parse(userStr);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

// Accès synchrone au cache mémoire (utiliser après loadSession())
export function getToken(): string | null {
  return authToken;
}

export function getUser(): User | null {
  return currentUser;
}

export function isAuthenticated(): boolean {
  return authToken !== null;
}
