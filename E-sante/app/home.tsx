// app/home.tsx
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { authAPI, patientAPI } from '../services/api';
import { getEHopitalConsultationDeepLink } from '../services/qr';

export default function HomeScreen() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [consultations, setConsultations] = useState<any[]>([]);
  const [ordonnances, setOrdonnances] = useState<any[]>([]);
  const [vaccins, setVaccins] = useState<any[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);

        // Récupérer l'utilisateur connecté depuis AsyncStorage
        const currentUser = await authAPI.getCurrentUser();

        // Récupérer profil et données médicales une par une pour identifier les erreurs
        console.log('📊 Récupération du profil...');
        const profile = await patientAPI.getProfile();
        console.log('✅ Profil récupéré:', profile);
        
        console.log('📊 Récupération des consultations...');
        const consults = await patientAPI.getConsultations();
        console.log('✅ Consultations récupérées:', consults);
        
        console.log('📊 Récupération des ordonnances...');
        const ordos = await patientAPI.getOrdonnances();
        console.log('✅ Ordonnances récupérées:', ordos);
        
        console.log('📊 Récupération des vaccins...');
        const vacs = await patientAPI.getVaccins();
        console.log('✅ Vaccins récupérés:', vacs);

        // Fusionner infos de login et profil
        setUser({ ...currentUser, ...profile });
        setConsultations(consults);
        setOrdonnances(ordos);
        setVaccins(vacs);
      } catch (error) {
        console.error('Erreur chargement données:', error);
        alert('Erreur de chargement des données');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleLogout = async () => {
    await authAPI.logout();
    router.replace('/auth/login');
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#17A2B8" />
        <Text style={{ marginTop: 10, fontSize: 16, color: '#7F8C8D' }}>Chargement...</Text>
      </View>
    );
  }

  const derniereConsultation = consultations[0];
  const prochainRappelVaccin = vaccins.find(v => v.prochain_rappel);
  const ordonnancesActives = ordonnances.filter(o => o.statut === 'Active').length;

  const patientId = user?.patient_id || user?.id;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.profileSection}>
            {/* QR Code principal (large) pour scan */}
            <View style={styles.qrContainer}>
              {patientId ? (
                <QRCode
                  value={getEHopitalConsultationDeepLink(patientId) || ''}
                  size={220}
                  backgroundColor="white"
                  color="black"
                />
              ) : (
                <Text style={{ color: '#2C3E50' }}>ID patient indisponible</Text>
              )}
            </View>
            <Text style={styles.userName}>{user?.prenom} {user?.nom}</Text>
            <Text style={{ color: '#FFFFFF' }}>{user?.email}</Text>
            <Text style={{ color: '#FFFFFF' }}>{user?.telephone}</Text>

            <TouchableOpacity
              style={{
                position: 'absolute',
                top: 10,
                right: 10,
                padding: 10,
                backgroundColor: 'rgba(255,255,255,0.2)',
                borderRadius: 20,
              }}
              onPress={handleLogout}
            >
              <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.content}>
          {/* Dernière consultation */}
          {derniereConsultation && (
            <TouchableOpacity 
              style={styles.card}
              onPress={() => router.push({
                pathname: '/consultation-details',
                params: { consultationId: derniereConsultation.id.toString() }
              })}
            >
              <View style={styles.cardHeader}>
                <View style={[styles.iconCircle, { backgroundColor: '#E8F8F5' }]}>
                  <Ionicons name="medkit" size={24} color="#17A2B8" />
                </View>
                <View style={styles.cardTextContainer}>
                  <Text style={styles.cardTitle}>Dernière consultation</Text>
                  <Text style={styles.cardDate}>
                    {new Date(derniereConsultation.date_consultation).toLocaleDateString('fr-FR')}
                  </Text>
                  <Text style={styles.cardSubtitle}>Dr. {derniereConsultation.medecin}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#17A2B8" />
              </View>
            </TouchableOpacity>
          )}

          {/* Prochain rappel vaccin */}
          {prochainRappelVaccin && (
            <TouchableOpacity style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={[styles.iconCircle, { backgroundColor: '#E8F8F5' }]}>
                  <Ionicons name="calendar" size={24} color="#17A2B8" />
                </View>
                <View style={styles.cardTextContainer}>
                  <Text style={styles.cardTitle}>Prochain rappel vaccin</Text>
                  <Text style={styles.cardDate}>
                    {new Date(prochainRappelVaccin.prochain_rappel).toLocaleDateString('fr-FR')}
                  </Text>
                  <Text style={styles.cardSubtitle}>{prochainRappelVaccin.nom}</Text>
                </View>
              </View>
            </TouchableOpacity>
          )}

          {/* Alertes santé */}
          <TouchableOpacity style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={[styles.iconCircle, { backgroundColor: '#FFF3E0' }]}>
                <Ionicons name="notifications" size={24} color="#FF9800" />
              </View>
              <View style={styles.cardTextContainer}>
                <Text style={styles.cardTitle}>Alertes santé</Text>
                <Text style={styles.cardSubtitle}>
                  {ordonnancesActives} ordonnance{ordonnancesActives > 1 ? 's' : ''} active{ordonnancesActives > 1 ? 's' : ''}
                </Text>
              </View>
            </View>
          </TouchableOpacity>

          {/* Grid de boutons d'action */}
          <View style={styles.actionsGrid}>
            <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/carnet')}>
              <View style={[styles.actionIcon, { backgroundColor: '#E8F8F5' }]}>
                <Ionicons name="book" size={28} color="#17A2B8" />
              </View>
              <Text style={styles.actionText}>Mon carnet</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/consultations')}>
              <View style={[styles.actionIcon, { backgroundColor: '#E8F8F5' }]}>
                <Ionicons name="clipboard" size={28} color="#17A2B8" />
              </View>
              <Text style={styles.actionText}>Mes consultations</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/ordonnances')}>
              <View style={[styles.actionIcon, { backgroundColor: '#FFE8E8' }]}>
                <Ionicons name="medkit-outline" size={28} color="#FF6B6B" />
              </View>
              <Text style={styles.actionText}>Mes ordonnances</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/carnet')}>
              <View style={[styles.actionIcon, { backgroundColor: '#E8F8F5' }]}>
                <Ionicons name="qr-code" size={28} color="#17A2B8" />
              </View>
              <Text style={styles.actionText}>Mon QR Code</Text>
            </TouchableOpacity>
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
  header: {
    backgroundColor: '#17A2B8',
    paddingTop: 20,
    paddingBottom: 40,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  profileSection: {
    alignItems: 'center',
    marginTop: 10,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    marginBottom: 10,
  },
  qrContainer: {
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  content: {
    padding: 20,
    marginTop: -20,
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
  cardTextContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 4,
  },
  cardDate: {
    fontSize: 14,
    color: '#7F8C8D',
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#7F8C8D',
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  actionButton: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2C3E50',
    textAlign: 'center',
  },
});