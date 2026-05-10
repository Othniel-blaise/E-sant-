import React from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

export default function HomeScreen() {
  const colorScheme = useColorScheme();

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.content}>
        {/* Header */}
        <ThemedView style={styles.header}>
          <IconSymbol 
            size={60} 
            name="cross.fill" 
            color={Colors[colorScheme ?? 'light'].tint} 
          />
          <ThemedText type="title" style={styles.title}>
            Hôpital Connecté
          </ThemedText>
          <ThemedText style={styles.subtitle}>
            Tableau de bord médical
          </ThemedText>
        </ThemedView>

        {/* Statistiques rapides */}
        <ThemedView style={styles.statsContainer}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Statistiques du jour
          </ThemedText>
          
          <ThemedView style={styles.statsGrid}>
            <ThemedView style={styles.statCard}>
              <IconSymbol name="person.2.fill" size={32} color="#06b6d4" />
              <ThemedText type="title" style={styles.statNumber}>24</ThemedText>
              <ThemedText style={styles.statLabel}>Patients</ThemedText>
            </ThemedView>
            
            <ThemedView style={styles.statCard}>
              <IconSymbol name="stethoscope" size={32} color="#10b981" />
              <ThemedText type="title" style={styles.statNumber}>18</ThemedText>
              <ThemedText style={styles.statLabel}>Consultations</ThemedText>
            </ThemedView>
            
            <ThemedView style={styles.statCard}>
              <IconSymbol name="clock.fill" size={32} color="#f59e0b" />
              <ThemedText type="title" style={styles.statNumber}>6</ThemedText>
              <ThemedText style={styles.statLabel}>En attente</ThemedText>
            </ThemedView>
            
            <ThemedView style={styles.statCard}>
              <IconSymbol name="checkmark.circle.fill" size={32} color="#ef4444" />
              <ThemedText type="title" style={styles.statNumber}>12</ThemedText>
              <ThemedText style={styles.statLabel}>Urgences</ThemedText>
            </ThemedView>
          </ThemedView>
        </ThemedView>

        {/* Actions rapides */}
        <ThemedView style={styles.actionsContainer}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Actions rapides
          </ThemedText>
          
          <ThemedView style={styles.actionGrid}>
            <ThemedView style={styles.actionCard}>
              <IconSymbol name="person.badge.plus" size={24} color="#06b6d4" />
              <ThemedText style={styles.actionText}>Nouveau patient</ThemedText>
            </ThemedView>
            
            <ThemedView style={styles.actionCard}>
              <IconSymbol name="calendar.badge.plus" size={24} color="#10b981" />
              <ThemedText style={styles.actionText}>Planifier RDV</ThemedText>
            </ThemedView>
            
            <ThemedView style={styles.actionCard}>
              <IconSymbol name="doc.text.fill" size={24} color="#f59e0b" />
              <ThemedText style={styles.actionText}>Rapports</ThemedText>
            </ThemedView>
            
            <ThemedView style={styles.actionCard}>
              <IconSymbol name="bell.fill" size={24} color="#ef4444" />
              <ThemedText style={styles.actionText}>Alertes</ThemedText>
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
  title: {
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    opacity: 0.7,
  },
  statsContainer: {
    marginBottom: 32,
  },
  actionsContainer: {
    marginBottom: 32,
  },
  sectionTitle: {
    marginBottom: 16,
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    alignItems: 'center',
    padding: 16,
    marginBottom: 16,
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
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionCard: {
    width: '48%',
    alignItems: 'center',
    padding: 16,
    marginBottom: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  actionText: {
    marginTop: 8,
    fontSize: 12,
    textAlign: 'center',
  },
});
