import React from 'react';
import { StyleSheet, ScrollView, FlatList } from 'react-native';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

const patientsData = [
  { id: '1', name: 'Marie Dubois', age: 45, status: 'En consultation', time: '14:30' },
  { id: '2', name: 'Jean Martin', age: 32, status: 'En attente', time: '15:00' },
  { id: '3', name: 'Sophie Leroy', age: 28, status: 'Terminé', time: '13:45' },
  { id: '4', name: 'Pierre Moreau', age: 67, status: 'Urgence', time: '16:15' },
  { id: '5', name: 'Claire Petit', age: 23, status: 'En attente', time: '15:30' },
];

export default function PatientsScreen() {
  const colorScheme = useColorScheme();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'En consultation': return '#06b6d4';
      case 'En attente': return '#f59e0b';
      case 'Terminé': return '#10b981';
      case 'Urgence': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const renderPatient = ({ item }: { item: any }) => (
    <ThemedView style={styles.patientCard}>
      <ThemedView style={styles.patientInfo}>
        <ThemedView style={styles.avatar}>
          <IconSymbol name="person.fill" size={24} color="white" />
        </ThemedView>
        <ThemedView style={styles.patientDetails}>
          <ThemedText type="defaultSemiBold" style={styles.patientName}>
            {item.name}
          </ThemedText>
          <ThemedText style={styles.patientAge}>
            {item.age} ans
          </ThemedText>
        </ThemedView>
      </ThemedView>
      
      <ThemedView style={styles.patientStatus}>
        <ThemedView style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <ThemedText style={styles.statusText}>{item.status}</ThemedText>
        </ThemedView>
        <ThemedText style={styles.patientTime}>{item.time}</ThemedText>
      </ThemedView>
    </ThemedView>
  );

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.content}>
        <ThemedView style={styles.header}>
          <IconSymbol 
            size={40} 
            name="person.2.fill" 
            color={Colors[colorScheme ?? 'light'].tint} 
          />
          <ThemedText type="title" style={styles.title}>
            Patients
          </ThemedText>
        </ThemedView>

        <FlatList
          data={patientsData}
          renderItem={renderPatient}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
        />
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    marginLeft: 12,
  },
  listContainer: {
    paddingBottom: 20,
  },
  patientCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  patientInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#06b6d4',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  patientDetails: {
    flex: 1,
  },
  patientName: {
    fontSize: 16,
    marginBottom: 4,
  },
  patientAge: {
    fontSize: 14,
    opacity: 0.7,
  },
  patientStatus: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 4,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  patientTime: {
    fontSize: 12,
    opacity: 0.7,
  },
});
