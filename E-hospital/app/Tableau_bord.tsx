import React, { useState } from 'react';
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
import { useRouter } from 'expo-router';

export default function HopitalDashboard() {
  const router = useRouter();
  const [patientsJour] = useState(45);
  const [alertesMedicales] = useState(3);
  
  const patientsRecents = [
    {
      id: 1,
      nom: 'Dupont Jean',
      service: 'Suceres',
      tatuex: '6 5',
      chambre: '2'
    },
    {
      id: 2,
      nom: 'Martin Sophie',
      service: 'Lefebure Pierre',
      tatuex: '6 4',
      chambre: '2'
    }
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={['#1e3a8a', '#0d9488', '#10b981']}
        style={styles.container}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <View style={styles.logo}>
                <View style={styles.cross}>
                  <View style={styles.crossHorizontal} />
                  <View style={styles.crossVertical} />
                </View>
              </View>
            </View>
            <Text style={styles.title}>HÔPITAL CONNECTÉ</Text>
            <Text style={styles.subtitle}>TABLEAU DE BORD</Text>
            <TouchableOpacity 
              style={styles.settingsButton}
              activeOpacity={0.8}
              onPress={() => router.push('/profil_Utilisateur')}
            >
              <Ionicons name="settings-outline" size={22} color="#ffffff" />
            </TouchableOpacity>
          </View>

          {/* Stats Cards */}
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>PATIENTS DU JOUR</Text>
              <Text style={styles.statNumber}>{patientsJour}</Text>
              <Text style={styles.statStatus}>Exem anaue</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statLabel}>ALERTES MÉDICALES</Text>
              <Text style={styles.statNumber}>{alertesMedicales}</Text>
              <Text style={styles.statStatus}>Exem anaue</Text>
            </View>
          </View>

          {/* Patients Récents */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>PATIENTS RÉCENTS</Text>
            
            {patientsRecents.map((patient) => (
              <View key={patient.id} style={styles.patientCard}>
                <View style={styles.patientLeft}>
                  <View style={styles.avatar}>
                    <Ionicons name="person" size={24} color="#9ca3af" />
                  </View>
                  <View style={styles.patientInfo}>
                    <Text style={styles.patientName}>{patient.nom}</Text>
                    <Text style={styles.patientService}>{patient.service}</Text>
                  </View>
                </View>
                <View style={styles.patientRight}>
                  <Text style={styles.patientTatuex}>Tatuex {patient.tatuex}</Text>
                  <Text style={styles.patientChambre}>{patient.chambre}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* Action Buttons */}
          <View style={styles.actionsContainer}>
            <TouchableOpacity 
              style={styles.actionButton}
              activeOpacity={0.8}
              onPress={() => router.push('/scanner-qr-code-hopital')}
            >
              <Ionicons name="qr-code-outline" size={24} color="#ffffff" />
              <Text style={styles.actionButtonText}>SCANNER UN QR CODE</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionButton}
              activeOpacity={0.8}
            >
              <Ionicons name="search" size={24} color="#ffffff" />
              <Text style={styles.actionButtonText}>RECHERCHER UN PATIENT</Text>
            </TouchableOpacity>
          </View>

          {/* Créer Fiche Médicale */}
          <View style={styles.ficheSection}>
            <TouchableOpacity 
              style={styles.ficheButton}
              activeOpacity={0.8}
            >
              <View style={styles.ficheLeft}>
                <View style={styles.ficheAvatar}>
                  <Ionicons name="person-add" size={24} color="#9ca3af" />
                </View>
                <View>
                  <Text style={styles.ficheTitle}>CRÉER UNE FICHE MÉDICALE</Text>
                  <Text style={styles.ficheSubtitle}>Sastore 12</Text>
                </View>
              </View>
              <View style={styles.ficheRight}>
                <Text style={styles.ficheTatuex}>Tatuex 6 1</Text>
                <Text style={styles.ficheChambre}>2</Text>
              </View>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#1e3a8a',
  },
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 30,
  },
  settingsButton: {
    position: 'absolute',
    right: 16,
    top: 24,
    padding: 8,
  },
  logoContainer: {
    marginBottom: 12,
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: '#10b981',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cross: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  crossHorizontal: {
    position: 'absolute',
    width: 24,
    height: 4,
    backgroundColor: '#ffffff',
    borderRadius: 2,
  },
  crossVertical: {
    position: 'absolute',
    width: 4,
    height: 24,
    backgroundColor: '#ffffff',
    borderRadius: 2,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 16,
    color: '#ffffff',
    marginTop: 12,
    opacity: 0.9,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#374151',
    textAlign: 'center',
    marginBottom: 12,
  },
  statNumber: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  statStatus: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '500',
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  patientCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  patientLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  patientInfo: {
    flex: 1,
  },
  patientName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  patientService: {
    fontSize: 14,
    color: '#6b7280',
  },
  patientRight: {
    alignItems: 'flex-end',
  },
  patientTatuex: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '600',
    marginBottom: 2,
  },
  patientChambre: {
    fontSize: 14,
    color: '#6b7280',
  },
  actionsContainer: {
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 24,
  },
  actionButton: {
    backgroundColor: '#10b981',
    borderRadius: 28,
    paddingVertical: 18,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: 'bold',
    marginLeft: 12,
    letterSpacing: 0.5,
  },
  ficheSection: {
    paddingHorizontal: 16,
  },
  ficheButton: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ficheLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  ficheAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  ficheTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  ficheSubtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  ficheRight: {
    alignItems: 'flex-end',
  },
  ficheTatuex: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '600',
    marginBottom: 2,
  },
  ficheChambre: {
    fontSize: 14,
    color: '#6b7280',
  },
});