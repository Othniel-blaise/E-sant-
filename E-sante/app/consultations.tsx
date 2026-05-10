// app/consultations.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { patientAPI } from '../services/api';

interface Consultation {
  id: number;
  date_consultation: string;
  medecin: string;
  specialite?: string;
  hopital?: string;
  motif?: string;
}

export default function ConsultationsScreen() {
  const router = useRouter();
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadConsultations = async () => {
      try {
        setLoading(true);
        console.log('📋 Chargement des consultations...');
        const data = await patientAPI.getConsultations();
        console.log('✅ Consultations récupérées:', data);
        setConsultations(data);
      } catch (error) {
        console.error('Erreur chargement consultations:', error);
        // En cas d'erreur, on garde un tableau vide
        setConsultations([]);
      } finally {
        setLoading(false);
      }
    };

    loadConsultations();
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const handleViewDetails = (consultationId: number) => {
    router.push({
      pathname: '/consultation-details',
      params: { consultationId: consultationId.toString() }
    });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Mes consultations</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={[styles.container, styles.centerContent]}>
          <ActivityIndicator size="large" color="#17A2B8" />
          <Text style={styles.loadingText}>Chargement des consultations...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mes consultations</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {consultations.map((consultation) => (
            <View key={consultation.id} style={styles.consultationCard}>
              {/* Date */}
              <View style={styles.dateSection}>
                <View style={styles.iconCircle}>
                  <Ionicons name="calendar" size={24} color="#17A2B8" />
                </View>
                <Text style={styles.dateText}>{formatDate(consultation.date_consultation)}</Text>
              </View>

              {/* Informations médecin */}
              <View style={styles.infoSection}>
                <Text style={styles.medecinName}>Dr. {consultation.medecin}</Text>
                
                {consultation.specialite && (
                  <View style={styles.infoRow}>
                    <Ionicons name="medkit-outline" size={18} color="#7F8C8D" />
                    <Text style={styles.infoText}>{consultation.specialite}</Text>
                  </View>
                )}

                {consultation.hopital && (
                  <View style={styles.infoRow}>
                    <Ionicons name="business-outline" size={18} color="#7F8C8D" />
                    <Text style={styles.infoText}>{consultation.hopital}</Text>
                  </View>
                )}

                {consultation.motif && (
                  <View style={styles.infoRow}>
                    <Ionicons name="checkmark-circle" size={18} color="#7F8C8D" />
                    <Text style={styles.infoText}>{consultation.motif}</Text>
                  </View>
                )}
              </View>

              {/* Bouton Voir détails */}
              <TouchableOpacity 
                style={styles.detailsButton}
                onPress={() => handleViewDetails(consultation.id)}
              >
                <Ionicons name="eye-outline" size={20} color="#FFFFFF" />
                <Text style={styles.detailsButtonText}>Voir détails</Text>
              </TouchableOpacity>
            </View>
          ))}

          {/* Message si pas de consultations */}
          {consultations.length === 0 && !loading && (
            <View style={styles.emptyState}>
              <Ionicons name="calendar-outline" size={80} color="#BDC3C7" />
              <Text style={styles.emptyText}>Aucune consultation</Text>
              <Text style={styles.emptySubtext}>
                Vos consultations apparaîtront ici
              </Text>
              <TouchableOpacity style={styles.addButton}>
                <Ionicons name="add-circle" size={24} color="#17A2B8" />
                <Text style={styles.addButtonText}>Ajouter une consultation</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bouton flottant pour ajouter */}
      {consultations.length > 0 && (
        <TouchableOpacity style={styles.floatingButton}>
          <Ionicons name="add" size={28} color="#FFFFFF" />
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  header: {
    backgroundColor: '#17A2B8',
    paddingVertical: 15,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  placeholder: {
    width: 34,
  },
  content: {
    padding: 20,
  },
  consultationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  dateSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#E8F8F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  dateText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  infoSection: {
    marginBottom: 20,
  },
  medecinName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,
  },
  infoText: {
    fontSize: 15,
    color: '#7F8C8D',
    marginLeft: 10,
  },
  detailsButton: {
    backgroundColor: '#17A2B8',
    paddingVertical: 15,
    borderRadius: 15,
    alignItems: 'center',
    shadowColor: '#17A2B8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 3,
  },
  detailsButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#95A5A6',
    marginTop: 20,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#BDC3C7',
    marginTop: 10,
  },
  floatingButton: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#17A2B8',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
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
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    padding: 15,
    backgroundColor: '#E8F8F5',
    borderRadius: 12,
  },
  addButtonText: {
    fontSize: 16,
    color: '#17A2B8',
    fontWeight: '600',
    marginLeft: 8,
  },
});