// app/consultation-details.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { patientAPI } from '../services/api';

interface Consultation {
  id: number;
  date_consultation: string;
  medecin: string;
  specialite?: string;
  hopital?: string;
  motif?: string;
  diagnostic?: string;
  traitement?: string;
  ordonnance?: string;
  notes?: string;
}

export default function ConsultationDetailsScreen() {
  const router = useRouter();
  const { consultationId } = useLocalSearchParams();
  const [consultation, setConsultation] = useState<Consultation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadConsultationDetails = async () => {
      try {
        setLoading(true);
        console.log('📋 Chargement des détails de la consultation:', consultationId);
        
        // Pour l'instant, on récupère toutes les consultations et on filtre
        // Plus tard, on pourra créer un endpoint spécifique pour une consultation
        const consultations = await patientAPI.getConsultations();
        const foundConsultation = consultations.find((c: Consultation) => c.id === parseInt(consultationId as string));
        
        if (foundConsultation) {
          setConsultation(foundConsultation);
        } else {
          Alert.alert('Erreur', 'Consultation non trouvée');
          router.back();
        }
      } catch (error) {
        console.error('Erreur chargement consultation:', error);
        Alert.alert('Erreur', 'Impossible de charger les détails de la consultation');
      } finally {
        setLoading(false);
      }
    };

    if (consultationId) {
      loadConsultationDetails();
    }
  }, [consultationId]);

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#17A2B8" />
        <Text style={styles.loadingText}>Chargement des détails...</Text>
      </View>
    );
  }

  if (!consultation) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Ionicons name="document-outline" size={64} color="#7F8C8D" />
        <Text style={styles.noDataText}>Aucune consultation trouvée</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Détails Consultation</Text>
        <TouchableOpacity style={styles.shareButton}>
          <Ionicons name="share-outline" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Informations générales */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconCircle, { backgroundColor: '#E8F8F5' }]}>
              <Ionicons name="calendar" size={24} color="#17A2B8" />
            </View>
            <View style={styles.cardTitleContainer}>
              <Text style={styles.cardTitle}>Date et heure</Text>
              <Text style={styles.cardSubtitle}>{formatDate(consultation.date_consultation)}</Text>
              <Text style={styles.cardTime}>{formatTime(consultation.date_consultation)}</Text>
            </View>
          </View>
        </View>

        {/* Médecin */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconCircle, { backgroundColor: '#E3F2FD' }]}>
              <Ionicons name="person" size={24} color="#2196F3" />
            </View>
            <View style={styles.cardTitleContainer}>
              <Text style={styles.cardTitle}>Médecin</Text>
              <Text style={styles.cardSubtitle}>{consultation.medecin}</Text>
              {consultation.specialite && (
                <Text style={styles.cardSpeciality}>{consultation.specialite}</Text>
              )}
            </View>
          </View>
        </View>

        {/* Lieu */}
        {consultation.hopital && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={[styles.iconCircle, { backgroundColor: '#FFF3E0' }]}>
                <Ionicons name="location" size={24} color="#FF9800" />
              </View>
              <View style={styles.cardTitleContainer}>
                <Text style={styles.cardTitle}>Lieu</Text>
                <Text style={styles.cardSubtitle}>{consultation.hopital}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Motif de consultation */}
        {consultation.motif && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Motif de consultation</Text>
            <Text style={styles.sectionContent}>{consultation.motif}</Text>
          </View>
        )}

        {/* Diagnostic */}
        {consultation.diagnostic && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Diagnostic</Text>
            <Text style={styles.sectionContent}>{consultation.diagnostic}</Text>
          </View>
        )}

        {/* Traitement */}
        {consultation.traitement && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Traitement prescrit</Text>
            <Text style={styles.sectionContent}>{consultation.traitement}</Text>
          </View>
        )}

        {/* Ordonnance */}
        {consultation.ordonnance && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Ordonnance</Text>
            <Text style={styles.sectionContent}>{consultation.ordonnance}</Text>
          </View>
        )}

        {/* Notes */}
        {consultation.notes && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Notes du médecin</Text>
            <Text style={styles.sectionContent}>{consultation.notes}</Text>
          </View>
        )}

        {/* Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="download-outline" size={20} color="#17A2B8" />
            <Text style={styles.actionButtonText}>Exporter PDF</Text>
          </TouchableOpacity>
        </View>

        {/* Espacement en bas */}
        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#7F8C8D',
  },
  noDataText: {
    fontSize: 18,
    color: '#7F8C8D',
    marginTop: 16,
    marginBottom: 20,
  },
  header: {
    backgroundColor: '#17A2B8',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 16,
    color: '#17A2B8',
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  shareButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  cardTitleContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 16,
    color: '#34495E',
    fontWeight: '500',
  },
  cardSpeciality: {
    fontSize: 14,
    color: '#7F8C8D',
    fontStyle: 'italic',
  },
  cardTime: {
    fontSize: 14,
    color: '#17A2B8',
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 10,
  },
  sectionContent: {
    fontSize: 15,
    color: '#34495E',
    lineHeight: 22,
  },
  actionsContainer: {
    marginTop: 20,
    marginBottom: 10,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#17A2B8',
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#17A2B8',
    marginLeft: 8,
  },
  bottomSpacing: {
    height: 30,
  },
});
