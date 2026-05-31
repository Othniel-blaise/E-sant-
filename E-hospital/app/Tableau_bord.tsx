import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { request } from '../services/api';
import { getToken } from '../services/session';

type PatientRecent = {
  id: number;
  nom: string;
  prenom: string;
  service: string | null;
  derniere_consultation: string;
};

type Stats = {
  patients_jour: number;
  alertes_medicales: number;
  patients_recents: PatientRecent[];
};

export default function HopitalDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    try {
      const token = getToken();
      if (!token) {
        router.replace('/auth/H_Login');
        return;
      }
      const data = await request<Stats>('/api/hopital/stats', 'GET', undefined, token);
      setStats(data);
      setError(null);
    } catch (e: any) {
      setError(e?.message || 'Erreur de chargement');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchStats();
  }, [fetchStats]);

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
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#ffffff"
            />
          }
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

          {/* Chargement */}
          {loading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#ffffff" />
              <Text style={styles.loadingText}>Chargement...</Text>
            </View>
          )}

          {/* Erreur */}
          {error && !loading && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity onPress={fetchStats} style={styles.retryButton}>
                <Text style={styles.retryText}>Réessayer</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Stats Cards */}
          {stats && (
            <>
              <View style={styles.statsContainer}>
                <View style={styles.statCard}>
                  <Text style={styles.statLabel}>PATIENTS DU JOUR</Text>
                  <Text style={styles.statNumber}>{stats.patients_jour}</Text>
                  <Text style={styles.statStatus}>Aujourd'hui</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statLabel}>ORDONNANCES ACTIVES</Text>
                  <Text style={[styles.statNumber, stats.alertes_medicales > 0 && styles.statNumberAlert]}>
                    {stats.alertes_medicales}
                  </Text>
                  <Text style={styles.statStatus}>En cours</Text>
                </View>
              </View>

              {/* Patients Récents */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>PATIENTS RÉCENTS</Text>
                {stats.patients_recents.length === 0 ? (
                  <Text style={styles.emptyText}>Aucune consultation aujourd'hui</Text>
                ) : (
                  stats.patients_recents.map((patient) => (
                    <TouchableOpacity
                      key={patient.id}
                      style={styles.patientCard}
                      onPress={() =>
                        router.push({
                          pathname: '/dossier-patient',
                          params: { patientId: String(patient.id) },
                        })
                      }
                    >
                      <View style={styles.patientLeft}>
                        <View style={styles.avatar}>
                          <Ionicons name="person" size={24} color="#9ca3af" />
                        </View>
                        <View style={styles.patientInfo}>
                          <Text style={styles.patientName}>
                            {patient.prenom} {patient.nom}
                          </Text>
                          <Text style={styles.patientService}>
                            {patient.service || 'Consultation générale'}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.patientRight}>
                        <Text style={styles.patientDate}>
                          {new Date(patient.derniere_consultation).toLocaleDateString('fr-FR')}
                        </Text>
                        <Ionicons name="chevron-forward" size={16} color="#9ca3af" />
                      </View>
                    </TouchableOpacity>
                  ))
                )}
              </View>
            </>
          )}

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
              onPress={() => router.push('/scanner-qr-code-hopital')}
            >
              <Ionicons name="search" size={24} color="#ffffff" />
              <Text style={styles.actionButtonText}>RECHERCHER UN PATIENT</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#1e3a8a' },
  container: { flex: 1 },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: 40 },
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
  logoContainer: { marginBottom: 12 },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: '#10b981',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cross: { width: 32, height: 32, justifyContent: 'center', alignItems: 'center' },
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
  loadingContainer: { alignItems: 'center', paddingVertical: 40 },
  loadingText: { color: '#ffffff', marginTop: 12, fontSize: 14 },
  errorContainer: {
    marginHorizontal: 16,
    backgroundColor: 'rgba(220,38,38,0.2)',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
  },
  errorText: { color: '#ffffff', fontSize: 14, textAlign: 'center', marginBottom: 12 },
  retryButton: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
  },
  retryText: { color: '#1e3a8a', fontWeight: '600', fontSize: 14 },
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
  statNumberAlert: { color: '#dc2626' },
  statStatus: { fontSize: 14, color: '#10b981', fontWeight: '500' },
  section: { paddingHorizontal: 16, marginBottom: 24 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  emptyText: {
    color: '#ffffff',
    opacity: 0.7,
    textAlign: 'center',
    paddingVertical: 16,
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
  patientLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  patientInfo: { flex: 1 },
  patientName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  patientService: { fontSize: 14, color: '#6b7280' },
  patientRight: { alignItems: 'flex-end', flexDirection: 'row', gap: 4 },
  patientDate: { fontSize: 13, color: '#6b7280' },
  actionsContainer: { paddingHorizontal: 16, gap: 12, marginBottom: 24 },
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
});
