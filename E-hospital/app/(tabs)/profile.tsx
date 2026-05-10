import React from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

export default function ProfileScreen() {
  const colorScheme = useColorScheme();

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.content}>
        {/* Header avec avatar */}
        <ThemedView style={styles.header}>
          <ThemedView style={styles.avatarContainer}>
            <IconSymbol 
              size={80} 
              name="person.circle.fill" 
              color={Colors[colorScheme ?? 'light'].tint} 
            />
          </ThemedView>
          <ThemedText type="title" style={styles.name}>
            Dr. Martin
          </ThemedText>
          <ThemedText style={styles.specialty}>
            Médecin généraliste
          </ThemedText>
        </ThemedView>

        {/* Informations personnelles */}
        <ThemedView style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Informations personnelles
          </ThemedText>
          
          <ThemedView style={styles.infoCard}>
            <ThemedView style={styles.infoRow}>
              <IconSymbol name="envelope.fill" size={20} color="#6b7280" />
              <ThemedText style={styles.infoText}>dr.martin@hopital.fr</ThemedText>
            </ThemedView>
            <ThemedView style={styles.infoRow}>
              <IconSymbol name="phone.fill" size={20} color="#6b7280" />
              <ThemedText style={styles.infoText}>+33 1 23 45 67 89</ThemedText>
            </ThemedView>
            <ThemedView style={styles.infoRow}>
              <IconSymbol name="location.fill" size={20} color="#6b7280" />
              <ThemedText style={styles.infoText}>Service de médecine générale</ThemedText>
            </ThemedView>
          </ThemedView>
        </ThemedView>

        {/* Statistiques */}
        <ThemedView style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Statistiques du mois
          </ThemedText>
          
          <ThemedView style={styles.statsGrid}>
            <ThemedView style={styles.statCard}>
              <IconSymbol name="person.2.fill" size={24} color="#06b6d4" />
              <ThemedText type="title" style={styles.statNumber}>156</ThemedText>
              <ThemedText style={styles.statLabel}>Patients</ThemedText>
            </ThemedView>
            
            <ThemedView style={styles.statCard}>
              <IconSymbol name="stethoscope" size={24} color="#10b981" />
              <ThemedText type="title" style={styles.statNumber}>89</ThemedText>
              <ThemedText style={styles.statLabel}>Consultations</ThemedText>
            </ThemedView>
            
            <ThemedView style={styles.statCard}>
              <IconSymbol name="clock.fill" size={24} color="#f59e0b" />
              <ThemedText type="title" style={styles.statNumber}>42h</ThemedText>
              <ThemedText style={styles.statLabel}>Heures</ThemedText>
            </ThemedView>
          </ThemedView>
        </ThemedView>

        {/* Actions */}
        <ThemedView style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Actions
          </ThemedText>
          
          <ThemedView style={styles.actionCard}>
            <ThemedView style={styles.actionRow}>
              <IconSymbol name="gear" size={20} color="#6b7280" />
              <ThemedText style={styles.actionText}>Paramètres</ThemedText>
              <IconSymbol name="chevron.right" size={16} color="#6b7280" />
            </ThemedView>
          </ThemedView>
          
          <ThemedView style={styles.actionCard}>
            <ThemedView style={styles.actionRow}>
              <IconSymbol name="bell" size={20} color="#6b7280" />
              <ThemedText style={styles.actionText}>Notifications</ThemedText>
              <IconSymbol name="chevron.right" size={16} color="#6b7280" />
            </ThemedView>
          </ThemedView>
          
          <ThemedView style={styles.actionCard}>
            <ThemedView style={styles.actionRow}>
              <IconSymbol name="questionmark.circle" size={20} color="#6b7280" />
              <ThemedText style={styles.actionText}>Aide</ThemedText>
              <IconSymbol name="chevron.right" size={16} color="#6b7280" />
            </ThemedView>
          </ThemedView>
        </ThemedView>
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
    alignItems: 'center',
    marginBottom: 32,
  },
  avatarContainer: {
    marginBottom: 16,
  },
  name: {
    marginBottom: 8,
  },
  specialty: {
    opacity: 0.7,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    marginBottom: 16,
    fontWeight: '600',
  },
  infoCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoText: {
    marginLeft: 12,
    fontSize: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    marginHorizontal: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  statNumber: {
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    opacity: 0.7,
  },
  actionCard: {
    marginBottom: 8,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  actionText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
  },
});
