import React from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

const consultationsData = [
  { id: '1', patient: 'Marie Dubois', doctor: 'Dr. Martin', time: '14:30', type: 'Consultation générale' },
  { id: '2', patient: 'Jean Martin', doctor: 'Dr. Leroy', time: '15:00', type: 'Suivi' },
  { id: '3', patient: 'Sophie Leroy', doctor: 'Dr. Moreau', time: '13:45', type: 'Urgence' },
  { id: '4', patient: 'Pierre Moreau', doctor: 'Dr. Petit', time: '16:15', type: 'Consultation spécialisée' },
];

export default function ConsultationsScreen() {
  const colorScheme = useColorScheme();

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Consultation générale': return '#06b6d4';
      case 'Suivi': return '#10b981';
      case 'Urgence': return '#ef4444';
      case 'Consultation spécialisée': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.content}>
        <ThemedView style={styles.header}>
          <IconSymbol 
            size={40} 
            name="stethoscope" 
            color={Colors[colorScheme ?? 'light'].tint} 
          />
          <ThemedText type="title" style={styles.title}>
            Consultations
          </ThemedText>
        </ThemedView>

        {consultationsData.map((consultation) => (
          <ThemedView key={consultation.id} style={styles.consultationCard}>
            <ThemedView style={styles.consultationHeader}>
              <ThemedView style={styles.timeContainer}>
                <IconSymbol name="clock.fill" size={16} color="#6b7280" />
                <ThemedText style={styles.timeText}>{consultation.time}</ThemedText>
              </ThemedView>
              <ThemedView style={[styles.typeBadge, { backgroundColor: getTypeColor(consultation.type) }]}>
                <ThemedText style={styles.typeText}>{consultation.type}</ThemedText>
              </ThemedView>
            </ThemedView>
            
            <ThemedView style={styles.consultationInfo}>
              <ThemedView style={styles.infoRow}>
                <IconSymbol name="person.fill" size={16} color="#6b7280" />
                <ThemedText style={styles.infoText}>Patient: {consultation.patient}</ThemedText>
              </ThemedView>
              <ThemedView style={styles.infoRow}>
                <IconSymbol name="person.badge.plus" size={16} color="#6b7280" />
                <ThemedText style={styles.infoText}>Médecin: {consultation.doctor}</ThemedText>
              </ThemedView>
            </ThemedView>
          </ThemedView>
        ))}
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
  consultationCard: {
    padding: 16,
    marginBottom: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  consultationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: '600',
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  typeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  consultationInfo: {
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoText: {
    marginLeft: 8,
    fontSize: 14,
  },
});
