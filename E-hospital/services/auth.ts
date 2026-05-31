import { request } from './api';
import { setAuth } from './session';

type LoginResponse = {
  message: string;
  token: string;
  user: {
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
};

export async function login(email: string, password: string) {
  const data = await request<LoginResponse>('/api/auth/login', 'POST', { email, password });
  await setAuth(data.token, data.user);
  return data;
}
