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

let authToken: string | null = null;
let currentUser: User | null = null;

export function setAuth(token: string, user: User) {
  authToken = token;
  currentUser = user;
}

export function getToken(): string | null {
  return authToken;
}

export function getUser(): User | null {
  return currentUser;
}


