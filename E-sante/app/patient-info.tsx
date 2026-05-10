// app/patient-info.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { authAPI, patientAPI } from '../services/api';

interface PatientInfo {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  date_naissance?: string;
  lieu_naissance?: string;
  sexe?: string;
  adresse?: string;
  groupe_sanguin?: string;
}

export default function PatientInfoScreen() {
  const router = useRouter();
  const { patientId } = useLocalSearchParams();
  const [patient, setPatient] = useState<PatientInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPatientInfo();
  }, [patientId]);

  const loadPatientInfo = async () => {
    try {
      setLoading(true);
      
      if (!patientId) {
        Alert.alert('Erreur', 'ID patient manquant');
        return;
      }

      // Récupérer les informations du patient
      const patientData = await patientAPI.getProfile();
      
      if (patientData) {
        setPatient({
          id: patientData.id?.toString() || patientId as string,
          nom: patientData.nom || 'Inconnu',
          prenom: patientData.prenom || 'Inconnu',
          email: patientData.email || 'Non renseigné',
          telephone: patientData.telephone,
          date_naissance: patientData.date_naissance,
          lieu_naissance: patientData.lieu_naissance,
          sexe: patientData.sexe,
          adresse: patientData.adresse,
          groupe_sanguin: patientData.groupe_sanguin,
        });
      }
    } catch (error) {
      console.error('Erreur chargement patient:', error);
      Alert.alert('Erreur', 'Impossible de charger les informations du patient');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#17A2B8" />
          <Text style={styles.loadingText}>Chargement des informations...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!patient) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={64} color="#E74C3C" />
          <Text style={styles.errorText}>Patient non trouvé</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.iconContainer}>
              <Ionicons name="person" size={40} color="#FFFFFF" />
            </View>
            <Text style={styles.headerTitle}>Informations Patient</Text>
          </View>
        </View>

        {/* Contenu principal */}
        <View style={styles.content}>
          {/* Carte d'identité */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="id-card" size={24} color="#17A2B8" />
              <Text style={styles.cardTitle}>Identité</Text>
            </View>
            
            <View style={styles.infoSection}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Nom :</Text>
                <Text style={styles.infoValue}>{patient.nom}</Text>
              </View>
              
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Prénom :</Text>
                <Text style={styles.infoValue}>{patient.prenom}</Text>
              </View>
              
              {patient.date_naissance && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Date de naissance :</Text>
                  <Text style={styles.infoValue}>{patient.date_naissance}</Text>
                </View>
              )}
              
              {patient.lieu_naissance && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Lieu de naissance :</Text>
                  <Text style={styles.infoValue}>{patient.lieu_naissance}</Text>
                </View>
              )}
              
              {patient.sexe && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Sexe :</Text>
                  <Text style={styles.infoValue}>{patient.sexe}</Text>
                </View>
              )}
            </View>
          </View>

          {/* Contact */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="call" size={24} color="#17A2B8" />
              <Text style={styles.cardTitle}>Contact</Text>
            </View>
            
            <View style={styles.infoSection}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Email :</Text>
                <Text style={styles.infoValue}>{patient.email}</Text>
              </View>
              
              {patient.telephone && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Téléphone :</Text>
                  <Text style={styles.infoValue}>{patient.telephone}</Text>
                </View>
              )}
              
              {patient.adresse && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Adresse :</Text>
                  <Text style={styles.infoValue}>{patient.adresse}</Text>
                </View>
              )}
            </View>
          </View>

          {/* Informations médicales */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="medical" size={24} color="#17A2B8" />
              <Text style={styles.cardTitle}>Informations Médicales</Text>
            </View>
            
            <View style={styles.infoSection}>
              {patient.groupe_sanguin && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Groupe sanguin :</Text>
                  <Text style={[styles.infoValue, styles.bloodGroup]}>{patient.groupe_sanguin}</Text>
                </View>
              )}
              
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>ID Patient :</Text>
                <Text style={[styles.infoValue, styles.patientId]}>{patient.id}</Text>
              </View>
            </View>
          </View>

          {/* Note de sécurité */}
          <View style={styles.securityNote}>
            <Ionicons name="shield-checkmark" size={20} color="#27AE60" />
            <Text style={styles.securityText}>
              Ces informations sont confidentielles et ne doivent être partagées qu'avec des professionnels de santé autorisés.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#7F8C8D',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    marginTop: 10,
    fontSize: 18,
    color: '#E74C3C',
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: '#17A2B8',
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    alignItems: 'center',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  content: {
    padding: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginLeft: 10,
  },
  infoSection: {
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  infoLabel: {
    fontSize: 16,
    color: '#7F8C8D',
    fontWeight: '500',
    flex: 1,
  },
  infoValue: {
    fontSize: 16,
    color: '#2C3E50',
    fontWeight: '600',
    flex: 2,
    textAlign: 'right',
  },
  bloodGroup: {
    color: '#E74C3C',
    fontWeight: 'bold',
  },
  patientId: {
    fontFamily: 'monospace',
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  securityNote: {
    backgroundColor: '#E8F8F5',
    borderRadius: 10,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 10,
  },
  securityText: {
    fontSize: 14,
    color: '#27AE60',
    marginLeft: 10,
    flex: 1,
    lineHeight: 20,
  },
});
