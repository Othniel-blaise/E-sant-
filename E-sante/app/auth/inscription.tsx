// app/auth/signup.tsx
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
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

export default function PatientSignup() {
  const router = useRouter();
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [numero, setNumero] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    // Validations
    if (!nom || !prenom || !numero || !email || !password || !confirmPassword) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    // Validation du nom et prénom (au moins 2 caractères)
    if (nom.trim().length < 2) {
      Alert.alert('Erreur', 'Le nom doit contenir au moins 2 caractères');
      return;
    }

    if (prenom.trim().length < 2) {
      Alert.alert('Erreur', 'Le prénom doit contenir au moins 2 caractères');
      return;
    }

    // Validation du numéro de téléphone (au moins 8 chiffres)
    const phoneRegex = /^[0-9]{8,}$/;
    if (!phoneRegex.test(numero.replace(/\s/g, ''))) {
      Alert.alert('Erreur', 'Veuillez entrer un numéro de téléphone valide (min. 8 chiffres)');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Erreur', 'Veuillez entrer un email valide');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Erreur', 'Les mots de passe ne correspondent pas');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Erreur', 'Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch('http://192.168.1.19:3000/api/auth/register-patient', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json' 
        },
        body: JSON.stringify({
          nom: nom.trim(),
          prenom: prenom.trim(),
          numero: numero.replace(/\s/g, ''),
          email: email.toLowerCase().trim(),
          password,
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.err || 'Erreur lors de l\'inscription');
      }

      // Succès
      Alert.alert(
        'Succès ! 🎉',
        'Votre compte patient a été créé avec succès.\n\nConnectez-vous pour accéder à votre profil.',
        [
          {
            text: 'Se connecter',
            onPress: () => router.replace('/auth/login')
          }
        ]
      );

    } catch (err: any) {
      console.error('❌ Erreur inscription:', err);
      
      let errMessage = 'Erreur lors de l\'inscription';
      
      if (err.message.includes('déjà utilisé')) {
        errMessage = 'Cet email est déjà utilisé. Essayez de vous connecter.';
      } else if (err.message.includes('fetch')) {
        errMessage = 'Impossible de contacter le serveur.\nVérifiez votre connexion.';
      } else {
        errMessage = err.message;
      }
      
      Alert.alert('Erreur', errMessage);
      
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent} 
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            {/* Logo */}
            <View style={styles.logoContainer}>
              <View style={styles.heartIcon}>
                <View style={styles.heartLeft} />
                <View style={styles.heartRight} />
              </View>
              <Text style={styles.title}>INSCRIPTION</Text>
              <Text style={styles.subtitle}>Patient</Text>
            </View>

            {/* Formulaire */}
            <View style={styles.formContainer}>
              {/* Nom */}
              <View style={styles.inputContainer}>
                <Ionicons name="person" size={20} color="#999" style={styles.leftIcon} />
                <TextInput
                  style={[styles.input, styles.inputWithIcon]}
                  placeholder="Nom"
                  placeholderTextColor="#999"
                  value={nom}
                  onChangeText={setNom}
                  autoCapitalize="words"
                  editable={!loading}
                />
              </View>

              {/* Prénom */}
              <View style={styles.inputContainer}>
                <Ionicons name="person-outline" size={20} color="#999" style={styles.leftIcon} />
                <TextInput
                  style={[styles.input, styles.inputWithIcon]}
                  placeholder="Prénom"
                  placeholderTextColor="#999"
                  value={prenom}
                  onChangeText={setPrenom}
                  autoCapitalize="words"
                  editable={!loading}
                />
              </View>

              {/* Numéro de téléphone */}
              <View style={styles.inputContainer}>
                <Ionicons name="call" size={20} color="#999" style={styles.leftIcon} />
                <TextInput
                  style={[styles.input, styles.inputWithIcon]}
                  placeholder="Numéro de téléphone"
                  placeholderTextColor="#999"
                  value={numero}
                  onChangeText={setNumero}
                  keyboardType="phone-pad"
                  editable={!loading}
                />
              </View>

              {/* Email */}
              <View style={styles.inputContainer}>
                <Ionicons name="mail" size={20} color="#999" style={styles.leftIcon} />
                <TextInput
                  style={[styles.input, styles.inputWithIcon]}
                  placeholder="Email"
                  placeholderTextColor="#999"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  editable={!loading}
                />
              </View>

              {/* Mot de passe */}
              <View style={styles.inputContainer}>
                <Ionicons name="lock-closed" size={20} color="#999" style={styles.leftIcon} />
                <TextInput
                  style={[styles.input, styles.passwordInput]}
                  placeholder="Mot de passe (min. 6 caractères)"
                  placeholderTextColor="#999"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  editable={!loading}
                />
                <TouchableOpacity 
                  onPress={() => setShowPassword(!showPassword)} 
                  style={styles.eyeIcon} 
                  disabled={loading}
                >
                  <Ionicons 
                    name={showPassword ? 'eye-off' : 'eye'} 
                    size={20} 
                    color="#999" 
                  />
                </TouchableOpacity>
              </View>

              {/* Confirmer mot de passe */}
              <View style={styles.inputContainer}>
                <Ionicons name="lock-closed" size={20} color="#999" style={styles.leftIcon} />
                <TextInput
                  style={[styles.input, styles.passwordInput]}
                  placeholder="Confirmer le mot de passe"
                  placeholderTextColor="#999"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  editable={!loading}
                />
                <TouchableOpacity 
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)} 
                  style={styles.eyeIcon} 
                  disabled={loading}
                >
                  <Ionicons 
                    name={showConfirmPassword ? 'eye-off' : 'eye'} 
                    size={20} 
                    color="#999" 
                  />
                </TouchableOpacity>
              </View>

              {/* Bouton inscription */}
              <TouchableOpacity
                style={[styles.signupButton, loading && styles.signupButtonDisabled]}
                onPress={handleSignup}
                disabled={loading}
                activeOpacity={0.8}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.signupButtonText}>Créer mon compte</Text>
                )}
              </TouchableOpacity>

              {/* Lien vers login */}
              <TouchableOpacity 
                onPress={() => router.replace('/auth/login')} 
                style={styles.linkButton} 
                disabled={loading}
              >
                <Text style={styles.linkText}>
                  Déjà un compte ? <Text style={styles.linkTextBold}>Se connecter</Text>
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#17A2B8',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    padding: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  heartIcon: {
    width: 60,
    height: 60,
    marginBottom: 20,
    position: 'relative',
  },
  heartLeft: {
    position: 'absolute',
    width: 35,
    height: 35,
    backgroundColor: '#FF6B6B',
    borderRadius: 20,
    top: 5,
    left: 5,
  },
  heartRight: {
    position: 'absolute',
    width: 35,
    height: 35,
    backgroundColor: '#17A2B8',
    borderRadius: 20,
    top: 5,
    right: 5,
    transform: [{ rotate: '45deg' }],
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#17A2B8',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 18,
    color: '#7F8C8D',
    marginTop: 5,
  },
  formContainer: {
    width: '100%',
  },
  inputContainer: {
    marginBottom: 20,
    position: 'relative',
  },
  input: {
    backgroundColor: '#F8F9FA',
    borderRadius: 15,
    padding: 18,
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  inputWithIcon: {
    paddingLeft: 50,
  },
  passwordInput: {
    paddingLeft: 50,
    paddingRight: 50,
  },
  leftIcon: {
    position: 'absolute',
    left: 18,
    top: 18,
    zIndex: 1,
  },
  eyeIcon: {
    position: 'absolute',
    right: 18,
    top: 18,
    zIndex: 1,
  },
  signupButton: {
    backgroundColor: '#17A2B8',
    borderRadius: 15,
    padding: 18,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#17A2B8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 3,
  },
  signupButtonDisabled: {
    opacity: 0.6,
  },
  signupButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  linkButton: {
    alignItems: 'center',
    marginTop: 20,
  },
  linkText: {
    color: '#7F8C8D',
    fontSize: 16,
  },
  linkTextBold: {
    color: '#17A2B8',
    fontWeight: '600',
  },
});