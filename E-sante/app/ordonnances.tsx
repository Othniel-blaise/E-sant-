import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { patientAPI } from '../services/api';

interface Ordonnance {
  id: number;
  date_ordonnance: string;
  medecin: string;
  specialite?: string;
  statut: string;
}

export default function OrdonnancesScreen() {
  const router = useRouter();
  const [ordonnances, setOrdonnances] = useState<Ordonnance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    patientAPI.getOrdonnances()
      .then(setOrdonnances)
      .catch(() => setOrdonnances([]))
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

  const statutColor = (s: string) =>
    s === 'Active' ? '#17A2B8' : s === 'Expiree' ? '#E74C3C' : '#F39C12';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mes ordonnances</Text>
        <View style={{ width: 34 }} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#17A2B8" />
        </View>
      ) : ordonnances.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="document-text-outline" size={64} color="#BDC3C7" />
          <Text style={styles.emptyText}>Aucune ordonnance</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {ordonnances.map((ord) => (
            <View key={ord.id} style={styles.card}>
              <View style={styles.cardRow}>
                <View style={[styles.statutBadge, { backgroundColor: statutColor(ord.statut) }]}>
                  <Text style={styles.statutText}>{ord.statut}</Text>
                </View>
                <Text style={styles.dateText}>{formatDate(ord.date_ordonnance)}</Text>
              </View>
              <Text style={styles.medecinText}>Dr. {ord.medecin}</Text>
              {ord.specialite ? <Text style={styles.specialiteText}>{ord.specialite}</Text> : null}
            </View>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  header: {
    backgroundColor: '#17A2B8',
    paddingVertical: 15,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: { padding: 5 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 16, color: '#95A5A6', marginTop: 12 },
  list: { padding: 20 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  statutBadge: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  statutText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  dateText: { fontSize: 13, color: '#7F8C8D' },
  medecinText: { fontSize: 18, fontWeight: 'bold', color: '#2C3E50', marginBottom: 4 },
  specialiteText: { fontSize: 14, color: '#7F8C8D' },
});
