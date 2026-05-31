import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { authAPI } from '../../services/api';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// ─── Sélecteur de chips ──────────────────────────────────────────────────────
function ChipSelect<T extends string>({
  options, value, onChange,
}: { options: T[]; value: T | ''; onChange: (v: T) => void }) {
  return (
    <View style={chip.row}>
      {options.map((opt) => {
        const isUnknown  = opt === 'Inconnu';
        const isSelected = value === opt;
        return (
          <TouchableOpacity
            key={opt}
            style={[
              chip.item,
              isUnknown  && chip.itemUnknown,
              isSelected && (isUnknown ? chip.itemUnknownSelected : chip.itemSelected),
            ]}
            onPress={() => onChange(opt)}
          >
            <Text style={[
              chip.label,
              isUnknown  && chip.labelUnknown,
              isSelected && chip.labelSelected,
            ]}>
              {isUnknown ? '? Inconnu' : opt}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const chip = StyleSheet.create({
  row:                  { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  item:                 { borderRadius: 20, borderWidth: 1.5, borderColor: '#CBD5E0', paddingHorizontal: 14, paddingVertical: 8 },
  itemSelected:         { backgroundColor: '#17A2B8', borderColor: '#17A2B8' },
  itemUnknown:          { borderStyle: 'dashed', borderColor: '#A0AEC0' },
  itemUnknownSelected:  { backgroundColor: '#718096', borderColor: '#718096' },
  label:                { fontSize: 14, color: '#4A5568' },
  labelUnknown:         { color: '#718096' },
  labelSelected:        { color: '#fff', fontWeight: '600' },
});

// ─── Champ avec icône ─────────────────────────────────────────────────────────
function Field({
  icon, placeholder, value, onChange, keyboard = 'default',
  secure = false, showToggle = false, onToggle,
  optional = false,
}: {
  icon: string; placeholder: string; value: string;
  onChange: (v: string) => void; keyboard?: any;
  secure?: boolean; showToggle?: boolean; onToggle?: () => void;
  optional?: boolean;
}) {
  return (
    <View style={f.wrap}>
      <Ionicons name={icon as any} size={18} color="#999" style={f.icon} />
      <TextInput
        style={[f.input, showToggle && f.inputPad]}
        placeholder={optional ? `${placeholder} (optionnel)` : placeholder}
        placeholderTextColor="#aaa"
        value={value}
        onChangeText={onChange}
        keyboardType={keyboard}
        secureTextEntry={secure}
        autoCapitalize={keyboard === 'email-address' ? 'none' : 'sentences'}
      />
      {showToggle && onToggle && (
        <TouchableOpacity onPress={onToggle} style={f.eye}>
          <Ionicons name={secure ? 'eye-off' : 'eye'} size={18} color="#999" />
        </TouchableOpacity>
      )}
    </View>
  );
}

const f = StyleSheet.create({
  wrap:     { position: 'relative', marginBottom: 14 },
  icon:     { position: 'absolute', left: 14, top: 15, zIndex: 1 },
  input:    { backgroundColor: '#F7FAFC', borderRadius: 12, paddingVertical: 14, paddingLeft: 42, paddingRight: 16, fontSize: 15, color: '#2D3748', borderWidth: 1, borderColor: '#E2E8F0' },
  inputPad: { paddingRight: 46 },
  eye:      { position: 'absolute', right: 14, top: 15 },
});

// ─── En-tête de section ───────────────────────────────────────────────────────
function Section({ title, required }: { title: string; required?: boolean }) {
  return (
    <View style={s.sectionRow}>
      <Text style={s.sectionTitle}>{title}</Text>
      {required && <Text style={s.required}> *</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  sectionRow:   { flexDirection: 'row', alignItems: 'center', marginTop: 24, marginBottom: 12, borderLeftWidth: 3, borderLeftColor: '#17A2B8', paddingLeft: 10 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#2D3748' },
  required:     { fontSize: 14, color: '#E53E3E', fontWeight: '700' },
});

// ─── Constantes ───────────────────────────────────────────────────────────────
const CIVILITES  = ['Monsieur', 'Madame', 'Mademoiselle'] as const;
const SEXES      = ['Masculin', 'Feminin'] as const;
const GROUPES    = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Inconnu'] as const;

type Civilite    = typeof CIVILITES[number];
type Sexe        = typeof SEXES[number];
type GroupeSang  = typeof GROUPES[number];

// ─── Composant principal ──────────────────────────────────────────────────────
export default function PatientSignup() {
  const router = useRouter();

  // Compte
  const [email,           setEmail]           = useState('');
  const [password,        setPassword]        = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword,    setShowPassword]    = useState(true);
  const [showConfirm,     setShowConfirm]     = useState(true);

  // Identité
  const [civilite,       setCivilite]       = useState<Civilite | ''>('');
  const [nom,            setNom]            = useState('');
  const [prenom,         setPrenom]         = useState('');
  const [dateNaissance,  setDateNaissance]  = useState('');
  const [sexe,           setSexe]           = useState<Sexe | ''>('');

  // Contact
  const [telephone, setTelephone] = useState('');
  const [adresse,   setAdresse]   = useState('');
  const [ville,     setVille]     = useState('');

  // Santé
  const [groupeSanguin, setGroupeSanguin] = useState<GroupeSang | ''>('');
  const [taille,        setTaille]        = useState('');
  const [poids,         setPoids]         = useState('');

  const [loading, setLoading] = useState(false);

  // ── Conversion date DD/MM/YYYY → YYYY-MM-DD ──────────────────────────────
  const parseDateNaissance = (input: string): string | null => {
    const clean = input.replace(/\s/g, '');
    const parts = clean.split('/');
    if (parts.length === 3) {
      const [dd, mm, yyyy] = parts;
      if (dd.length === 2 && mm.length === 2 && yyyy.length === 4) {
        return `${yyyy}-${mm}-${dd}`;
      }
    }
    return null;
  };

  // ── Soumission ────────────────────────────────────────────────────────────
  const handleSignup = async () => {
    // Validations obligatoires
    if (!civilite || !nom || !prenom || !telephone || !email || !password || !confirmPassword) {
      Alert.alert('Champs manquants', 'Veuillez remplir tous les champs obligatoires (*).');
      return;
    }
    if (nom.trim().length < 2 || prenom.trim().length < 2) {
      Alert.alert('Erreur', 'Nom et prénom doivent contenir au moins 2 caractères.');
      return;
    }
    if (!/^[0-9]{8,}$/.test(telephone.replace(/\s/g, ''))) {
      Alert.alert('Erreur', 'Numéro de téléphone invalide (min. 8 chiffres).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      Alert.alert('Erreur', 'Adresse email invalide.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Erreur', 'Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Erreur', 'Les mots de passe ne correspondent pas.');
      return;
    }

    // Validation date (si renseignée)
    let dateFormatted: string | null = null;
    if (dateNaissance) {
      dateFormatted = parseDateNaissance(dateNaissance);
      if (!dateFormatted) {
        Alert.alert('Erreur', 'Format de date invalide. Utilisez JJ/MM/AAAA.');
        return;
      }
    }

    try {
      setLoading(true);
      await authAPI.register({
        nom:            nom.trim(),
        prenom:         prenom.trim(),
        numero:         telephone.replace(/\s/g, ''),
        email:          email.toLowerCase().trim(),
        password,
        civilite:       civilite || undefined,
        date_naissance: dateFormatted || undefined,
        sexe:           sexe || undefined,
        adresse:        adresse.trim() || undefined,
        ville:          ville.trim() || undefined,
        groupe_sanguin: (groupeSanguin && groupeSanguin !== 'Inconnu') ? groupeSanguin : undefined,
        taille:         taille || undefined,
        poids:          poids || undefined,
      });

      Alert.alert(
        'Compte créé !',
        'Votre dossier patient a été créé. Connectez-vous pour accéder à votre carnet de santé.',
        [{ text: 'Se connecter', onPress: () => router.replace('/auth/login') }]
      );
    } catch (err: any) {
      const msg = err.message?.includes('déjà utilisé')
        ? 'Cet email est déjà utilisé. Essayez de vous connecter.'
        : err.message?.includes('fetch') || err.message?.includes('Network')
          ? 'Impossible de contacter le serveur. Vérifiez votre connexion.'
          : err.message || "Erreur lors de l'inscription";
      Alert.alert('Erreur', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

          {/* ── Header ── */}
          <View style={styles.header}>
            <View style={styles.logoBox}>
              <Ionicons name="heart" size={28} color="#fff" />
            </View>
            <Text style={styles.title}>INSCRIPTION</Text>
            <Text style={styles.subtitle}>Créez votre carnet de santé numérique</Text>
          </View>

          <View style={styles.card}>

            {/* ──────────────── SECTION COMPTE ──────────────── */}
            <Section title="Informations de connexion" required />

            <Field icon="mail" placeholder="Email" value={email} onChange={setEmail} keyboard="email-address" />
            <Field icon="lock-closed" placeholder="Mot de passe (min. 6 caractères)" value={password}
              onChange={setPassword} secure={showPassword} showToggle onToggle={() => setShowPassword(p => !p)} />
            <Field icon="lock-closed" placeholder="Confirmer le mot de passe" value={confirmPassword}
              onChange={setConfirmPassword} secure={showConfirm} showToggle onToggle={() => setShowConfirm(p => !p)} />

            {/* ──────────────── SECTION IDENTITÉ ──────────────── */}
            <Section title="Identité" required />

            <Text style={styles.label}>Civilité *</Text>
            <ChipSelect options={[...CIVILITES]} value={civilite} onChange={setCivilite} />

            <View style={{ height: 14 }} />
            <Field icon="person" placeholder="Nom de famille" value={nom} onChange={setNom} />
            <Field icon="person-outline" placeholder="Prénom" value={prenom} onChange={setPrenom} />

            <Text style={styles.label}>Date de naissance (JJ/MM/AAAA)</Text>
            <Field icon="calendar" placeholder="JJ/MM/AAAA" value={dateNaissance}
              onChange={setDateNaissance} keyboard="numeric" optional />

            <Text style={styles.label}>Sexe</Text>
            <ChipSelect options={[...SEXES]} value={sexe} onChange={setSexe} />

            {/* ──────────────── SECTION CONTACT ──────────────── */}
            <Section title="Coordonnées" required />

            <Field icon="call" placeholder="Téléphone" value={telephone}
              onChange={setTelephone} keyboard="phone-pad" />
            <Field icon="location" placeholder="Adresse" value={adresse} onChange={setAdresse} optional />
            <Field icon="business" placeholder="Ville" value={ville} onChange={setVille} optional />

            {/* ──────────────── SECTION SANTÉ ──────────────── */}
            <Section title="Données médicales" />

            {/* Bandeau info */}
            <View style={styles.infoBanner}>
              <Ionicons name="information-circle-outline" size={16} color="#17A2B8" />
              <Text style={styles.infoText}>
                Ces informations sont facultatives. Vous pouvez les compléter ou les modifier à tout moment depuis votre profil.
              </Text>
            </View>

            <Text style={styles.label}>Groupe sanguin</Text>
            <ChipSelect options={[...GROUPES]} value={groupeSanguin} onChange={setGroupeSanguin} />
            <Text style={styles.hintText}>Sélectionnez "Inconnu" si vous ne connaissez pas votre groupe sanguin.</Text>

            <View style={{ height: 14 }} />
            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Field icon="resize" placeholder="Taille (cm)" value={taille}
                  onChange={setTaille} keyboard="numeric" optional />
              </View>
              <View style={{ width: 12 }} />
              <View style={{ flex: 1 }}>
                <Field icon="barbell" placeholder="Poids (kg)" value={poids}
                  onChange={setPoids} keyboard="numeric" optional />
              </View>
            </View>
            <Text style={styles.hintText}>Laissez vide si vous ne connaissez pas ces valeurs.</Text>

            {/* ──────────────── BOUTON ──────────────── */}
            <TouchableOpacity
              style={[styles.btn, loading && styles.btnDisabled]}
              onPress={handleSignup}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.btnText}>Créer mon dossier patient</Text>}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.replace('/auth/login')} style={styles.link} disabled={loading}>
              <Text style={styles.linkText}>
                Déjà un compte ? <Text style={styles.linkBold}>Se connecter</Text>
              </Text>
            </TouchableOpacity>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#17A2B8' },
  scroll:    { flexGrow: 1, paddingBottom: 40 },

  header: { alignItems: 'center', paddingVertical: 32, paddingHorizontal: 20 },
  logoBox: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center', alignItems: 'center', marginBottom: 14,
  },
  title:    { fontSize: 26, fontWeight: 'bold', color: '#fff', letterSpacing: 1 },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.85)', marginTop: 6, textAlign: 'center' },

  card: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 32,
    minHeight: 500,
  },

  label: { fontSize: 13, fontWeight: '600', color: '#4A5568', marginBottom: 6, marginTop: 4 },

  row2: { flexDirection: 'row' },

  btn: {
    backgroundColor: '#17A2B8',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 28,
    shadowColor: '#17A2B8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 4,
  },
  btnDisabled: { opacity: 0.6 },
  btnText:     { color: '#fff', fontSize: 17, fontWeight: '700' },

  link:     { alignItems: 'center', marginTop: 20 },
  linkText: { color: '#718096', fontSize: 15 },
  linkBold: { color: '#17A2B8', fontWeight: '700' },

  infoBanner: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: '#EBF8FF', borderRadius: 10, padding: 12, marginBottom: 16,
  },
  infoText: { flex: 1, fontSize: 13, color: '#2C7A7B', lineHeight: 19 },
  hintText: { fontSize: 12, color: '#A0AEC0', marginTop: 6, marginBottom: 4, fontStyle: 'italic' },
});
