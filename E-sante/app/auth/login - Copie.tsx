import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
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

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Erreur', 'Veuillez entrer un email valide');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch('http://192.168.1.19:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.toLowerCase().trim(),
          password: password,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Erreur de connexion');

      await AsyncStorage.setItem('token', data.token);
      await AsyncStorage.setItem('user', JSON.stringify(data.user));

      console.log('✅ Connexion réussie:', data.user);
      router.replace('/home');
    } catch (err: any) {
  console.error('❌ Erreur de connexion:', err);

  let errorMessage = 'Erreur de connexion';
  if (
    err.message === 'Network request failed' ||
    err.message.includes('fetch')
  ) {
    errorMessage =
      '⚠️ Connexion impossible Le serveur est injoignable. Vérifiez votre connexion Internet ou que le serveur est bien démarré'
  } else if  (err.response?.status === 401) {
    errorMessage = 'Email ou mot de passe incorrect';
  } else {
    errorMessage = err.message;
  }

  Alert.alert('Erreur', errorMessage);
}
finally {
      setLoading(false);
    }
  };

  const handleCreateAccount = () => {
    router.replace('/auth/inscription')
    // Alert.alert('Info', 'Fonctionnalité à venir');
  };

  const handleForgotPassword = () => {
    Alert.alert('Info', 'Fonctionnalité à venir');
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
              <Text style={styles.title}>CARNET</Text>
              <Text style={styles.title}>SANTÉ</Text>
              <Text style={styles.title}>DIGITAL</Text>
            </View>

            {/* Formulaire */}
            <View style={styles.formContainer}>
              {/* Email */}
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="Email"
                  placeholderTextColor="#999"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  editable={!loading}
                />
              </View>

              {/* Mot de passe */}
              <View style={styles.inputContainer}>
                <Ionicons
                  name="lock-closed"
                  size={20}
                  color="#999"
                  style={styles.lockIcon}
                />
                <TextInput
                  style={[styles.input, styles.passwordInput]}
                  placeholder="Mot de passe"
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

              {/* Bouton connexion */}
              <TouchableOpacity
                style={[
                  styles.loginButton,
                  loading && styles.loginButtonDisabled,
                ]}
                onPress={handleLogin}
                activeOpacity={0.8}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.loginButtonText}>Se connecter</Text>
                )}
              </TouchableOpacity>

              {/* Infos test */}
              <View style={styles.testInfoContainer}>
                <Text style={styles.testInfoTitle}>🧪 Compte de test :</Text>
                <Text style={styles.testInfoText}>
                  Email: jean.dupont@email.com
                </Text>
                <Text style={styles.testInfoText}>Mot de passe: 123456</Text>
              </View>

              {/* Liens */}
              <TouchableOpacity
                onPress={handleCreateAccount}
                style={styles.linkButton}
                disabled={loading}
              >
                <Text style={styles.linkText}>Créer un compte</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleForgotPassword}
                style={styles.linkButton}
                disabled={loading}
              >
                <Text style={styles.linkText}>Mot de passe oublié</Text>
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
  passwordInput: {
    paddingLeft: 50,
    paddingRight: 50,
  },
  lockIcon: {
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
  loginButton: {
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
  loginButtonDisabled: {
    opacity: 0.6,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  testInfoContainer: {
    backgroundColor: '#FFF3E0',
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  testInfoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#F57C00',
    marginBottom: 5,
  },
  testInfoText: {
    fontSize: 13,
    color: '#E65100',
    marginVertical: 2,
  },
  linkButton: {
    alignItems: 'center',
    marginTop: 20,
  },
  linkText: {
    color: '#17A2B8',
    fontSize: 16,
    fontWeight: '500',
  },
});
