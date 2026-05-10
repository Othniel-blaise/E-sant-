import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Alert,
  ActivityIndicator,
  Dimensions
} from 'react-native';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { router } from 'expo-router';
import { login } from '../../services/auth';
import { setAuth } from '../../services/session';

const { width, height } = Dimensions.get('window');

export default function HopitalConnecteLogin() {
  const [identifiant, setIdentifiant] = useState('');
  const [motPasse, setMotPasse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const handleSubmit = async () => {
    if (!identifiant || !motPasse) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    setIsLoading(true);
    try {
      const data = await login(identifiant, motPasse);
      setAuth(data.token, data.user);
      router.replace('/Tableau_bord');
    } catch (e: any) {
      Alert.alert('Erreur', e?.message || 'Erreur réseau');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Effet de fond dégradé */}
      <View style={styles.backgroundGradient} />
      
      {/* Points animés */}
      <View style={styles.animatedDots}>
        {[...Array(15)].map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              {
                left: Math.random() * width,
                top: Math.random() * height,
              }
            ]}
          />
        ))}
      </View>

      {/* Contenu principal */}
      <View style={styles.content}>
        {/* Logo et titre */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <View style={styles.logo}>
              <IconSymbol name="cross.fill" size={40} color="white" />
            </View>
          </View>
          <Text style={styles.title}>HÔPITAL CONNECTÉ</Text>
        </View>

        {/* Formulaire de connexion */}
        <View style={styles.form}>
          {/* Champ Identifiant */}
          <View style={styles.inputContainer}>
            <View style={styles.inputIcon}>
              <IconSymbol name="person.fill" size={20} color="#22d3ee" />
            </View>
            <TextInput
              style={styles.input}
              placeholder="Identifiant"
              placeholderTextColor="rgba(34, 211, 238, 0.7)"
              value={identifiant}
              onChangeText={setIdentifiant}
              autoCapitalize="none"
            />
          </View>

          {/* Champ Mot de passe */}
          <View style={styles.inputContainer}>
            <View style={styles.inputIcon}>
              <IconSymbol name="lock.fill" size={20} color="#22d3ee" />
            </View>
            <TextInput
              style={styles.input}
              placeholder="Mot de passe"
              placeholderTextColor="rgba(34, 211, 238, 0.7)"
              value={motPasse}
              onChangeText={setMotPasse}
              secureTextEntry
            />
          </View>

          {/* Bouton de connexion */}
          <TouchableOpacity
            style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
            onPress={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator color="#1f2937" size="small" />
                <Text style={styles.loadingText}>Connexion...</Text>
              </View>
            ) : (
              <Text style={styles.loginButtonText}>Se connecter</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Vérification des droits d'accès */}
        <View style={styles.verificationSection}>
          <Text style={styles.verificationText}>Vérification des droits d'accès</Text>
          <View style={styles.gearContainer}>
            <IconSymbol name="gear" size={32} color="rgba(255,255,255,0.8)" />
          </View>
        </View>

        {/* Session sécurisée */}
        <View style={styles.securitySection}>
          <Text style={styles.securityText}>Session sécurisée temporaire</Text>
          <View style={styles.lockContainer}>
            <IconSymbol name="lock.fill" size={28} color="rgba(255,255,255,0.9)" />
            {/* Ondes radio simulées */}
            <View style={styles.radioWaves}>
              {[1, 2, 3].map((i) => (
                <View
                  key={i}
                  style={[
                    styles.radioWave,
                    {
                      width: 28 + i * 12,
                      height: 28 + i * 12,
                    }
                  ]}
                />
              ))}
            </View>
          </View>
        </View>
      </View>

      {/* Indicateur en bas */}
      <View style={styles.bottomIndicator}>
        <View style={styles.indicatorBar} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0c4a6e',
  },
  backgroundGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#0c4a6e',
  },
  animatedDots: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  dot: {
    position: 'absolute',
    width: 8,
    height: 8,
    backgroundColor: '#22d3ee',
    borderRadius: 4,
    opacity: 0.4,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    zIndex: 10,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoContainer: {
    marginBottom: 16,
  },
  logo: {
    width: 80,
    height: 80,
    backgroundColor: '#06b6d4',
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#06b6d4',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    letterSpacing: 1,
  },
  form: {
    marginBottom: 40,
  },
  inputContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  inputIcon: {
    position: 'absolute',
    left: 16,
    top: 16,
    zIndex: 1,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    paddingVertical: 16,
    paddingLeft: 48,
    paddingRight: 16,
    color: 'white',
    fontSize: 16,
  },
  loginButton: {
    backgroundColor: '#84cc16',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  loginButtonDisabled: {
    opacity: 0.5,
  },
  loginButtonText: {
    color: '#1f2937',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadingText: {
    color: '#1f2937',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  verificationSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  verificationText: {
    color: 'white',
    fontSize: 14,
    marginBottom: 12,
  },
  gearContainer: {
    alignItems: 'center',
  },
  securitySection: {
    alignItems: 'center',
  },
  securityText: {
    color: 'white',
    fontSize: 14,
    marginBottom: 12,
  },
  lockContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioWaves: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioWave: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    borderRadius: 50,
  },
  bottomIndicator: {
    position: 'absolute',
    bottom: 32,
    left: '50%',
    marginLeft: -64,
  },
  indicatorBar: {
    width: 128,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderRadius: 2,
  },
});