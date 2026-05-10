import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { getUser } from '../services/session';

export default function ProfilUtilisateur() {
  const user = getUser();
  const activitesRecentes = [
    {
      id: 1,
      type: 'Consultation dossier',
      dossier: 'HC-1345',
      heure: '10:30'
    },
    {
      id: 2,
      type: 'Modification dossier',
      dossier: 'HC-1345',
      heure: '10:35'
    },
    {
      id: 3,
      type: 'Connexion',
      date: '2023-10-26',
      heure: '09:00'
    }
  ];

  const handleDeconnexion = () => {
    console.log('Déconnexion sécurisée');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={['#1e40af', '#0d9488', '#10b981']}
        style={styles.container}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Effet de réseau en arrière-plan */}
        <View style={styles.networkBackground}>
          {[...Array(15)].map((_, i) => (
            <View
              key={i}
              style={[
                styles.networkDot,
                {
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }
              ]}
            />
          ))}
        </View>

        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header avec logo médical */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <View style={styles.logoCircle}>
                <View style={styles.caduceus}>
                  {/* Bâton central */}
                  <View style={styles.staff} />
                  {/* Serpents stylisés */}
                  <View style={styles.snake1} />
                  <View style={styles.snake2} />
                  {/* Ailes */}
                  <View style={[styles.wing, styles.wingLeft]} />
                  <View style={[styles.wing, styles.wingRight]} />
                </View>
              </View>
            </View>

            <Text style={styles.doctorName}>
              {user?.role === 'medecin' || user?.role === 'infirmier' ? `DR. ${user?.prenom ?? ''} ${user?.nom ?? ''}`.trim() : (user?.prenom || user?.nom) || 'Utilisateur'}
            </Text>
            <Text style={styles.profileTitle}>
              {user?.role === 'medecin' ? 'Médecin' : user?.role === 'infirmier' ? 'Infirmier(ère)' : (user?.role || 'Profil')}
            </Text>
          </View>

          {/* Informations Personnelles */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>INFORMATIONS PERSONNELLES</Text>
            <View style={styles.infoContainer}>
              {(user?.specialite || user?.role === 'medecin') && (
                <View style={styles.infoRow}>
                  <Ionicons name="medical" size={16} color="#ffffff" style={styles.infoIcon} />
                  <Text style={styles.infoText}>Spécialité : {user?.specialite || '–'}</Text>
                </View>
              )}
              <View style={styles.infoRow}>
                <Ionicons name="call" size={16} color="#ffffff" style={styles.infoIcon} />
                <Text style={styles.infoText}>Téléphone : {user?.telephone || '–'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="mail" size={16} color="#ffffff" style={styles.infoIcon} />
                <Text style={styles.infoText}>Email : {user?.email || '–'}</Text>
              </View>
            </View>
          </View>

          {/* Activité Récente */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>ACTIVITÉ RÉCENTE</Text>
            <View style={styles.activityContainer}>
              {activitesRecentes.map((activite) => (
                <View key={activite.id} style={styles.activityRow}>
                  <View style={styles.activityDot} />
                  <Text style={styles.activityText}>
                    {activite.type}
                    {activite.dossier && ` : ${activite.dossier}`}
                    {activite.date && ` : ${activite.date}`}
                    {` (${activite.heure})`}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Bouton Déconnexion */}
          <TouchableOpacity 
            style={styles.deconnexionButton}
            onPress={handleDeconnexion}
            activeOpacity={0.9}
          >
            <Ionicons name="lock-closed" size={24} color="#ffffff" />
            <Text style={styles.deconnexionText}>DÉCONNXION SÉCURISÉE</Text>
          </TouchableOpacity>

          {/* Indicateur de swipe */}
          <View style={styles.swipeIndicator}>
            <View style={styles.swipeBar} />
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#1e40af',
  },
  container: {
    flex: 1,
  },
  networkBackground: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    opacity: 0.3,
  },
  networkDot: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#06b6d4',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 40,
  },
  logoContainer: {
    marginBottom: 20,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: '#ffffff',
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  caduceus: {
    width: 50,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  staff: {
    width: 3,
    height: 50,
    backgroundColor: '#ffffff',
    position: 'absolute',
  },
  snake1: {
    width: 20,
    height: 2,
    backgroundColor: '#ffffff',
    position: 'absolute',
    top: 15,
    transform: [{ rotate: '45deg' }],
  },
  snake2: {
    width: 20,
    height: 2,
    backgroundColor: '#ffffff',
    position: 'absolute',
    top: 30,
    transform: [{ rotate: '-45deg' }],
  },
  wing: {
    position: 'absolute',
    top: 8,
    width: 16,
    height: 12,
    backgroundColor: '#ffffff',
    borderRadius: 8,
  },
  wingLeft: {
    left: -8,
    transform: [{ rotate: '-20deg' }],
  },
  wingRight: {
    right: -8,
    transform: [{ rotate: '20deg' }],
  },
  doctorName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  profileTitle: {
    fontSize: 15,
    color: '#ffffff',
    opacity: 0.9,
    letterSpacing: 1,
  },
  card: {
    marginHorizontal: 16,
    marginBottom: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    backdropFilter: 'blur(10px)',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  infoContainer: {
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoIcon: {
    marginRight: 10,
    opacity: 0.9,
  },
  infoText: {
    fontSize: 15,
    color: '#ffffff',
    flex: 1,
  },
  activityContainer: {
    gap: 10,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingLeft: 4,
  },
  activityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#ffffff',
    marginTop: 6,
    marginRight: 12,
  },
  activityText: {
    fontSize: 14,
    color: '#ffffff',
    flex: 1,
    lineHeight: 20,
  },
  deconnexionButton: {
    marginHorizontal: 16,
    backgroundColor: '#dc2626',
    borderRadius: 16,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#dc2626',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
    marginBottom: 30,
  },
  deconnexionText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 12,
    letterSpacing: 0.5,
  },
  swipeIndicator: {
    alignItems: 'center',
    paddingBottom: 10,
  },
  swipeBar: {
    width: 134,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
});