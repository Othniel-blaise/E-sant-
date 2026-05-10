import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
  Modal,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function HistoriqueMedical() {
  const router = useRouter();
  const [modalVisible, setModalVisible] = useState(false);
  const [diagnostic, setDiagnostic] = useState('');
  const [docteur, setDocteur] = useState('Dr. Martin');

  const journalData = [
    {
      id: 1,
      date: '12/09/2025',
      diagnostic: 'Dr. Coulibaly',
      traitement: 'Coartem',
      observation: 'Guéri'
    },
    {
      id: 2,
      date: '10/06/2025',
      diagnostic: 'Dr. Akissi',
      traitement: '',
      observation: 'Guéri'
    },
    {
      id: 3,
      date: 'Anémie',
      diagnostic: 'Fer + Vitamine B',
      traitement: '',
      observation: 'En cours'
    },
    {
      id: 4,
      date: 'Anémie',
      diagnostic: '',
      traitement: '',
      observation: ''
    },
    {
      id: 5,
      date: 'Dr. M',
      diagnostic: '',
      traitement: '',
      observation: ''
    }
  ];

  const handleAjouterDiagnostic = () => {
    setModalVisible(true);
  };

  const handleEnregistrer = () => {
    console.log('Enregistrer:', { diagnostic, docteur });
    setModalVisible(false);
    setDiagnostic('');
  };

  const handleModifier = () => {
    console.log('Modifier');
  };

  const handleSupprimer = () => {
    console.log('Supprimer');
  };

  const handleRetour = () => {
    router.back();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.logo}>
            <View style={styles.logoCircle}>
              <View style={styles.crossH} />
              <View style={styles.crossV} />
            </View>
          </View>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>HÔPÔTAL</Text>
            <Text style={styles.headerTitle}>CONNECTÉ</Text>
          </View>
        </View>
        <Text style={styles.headerSubtitle}>HISTORIQUE MÉDICAL</Text>
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Journal Table */}
        <View style={styles.tableContainer}>
          <Text style={styles.tableTitle}>JOURNAL D'ACCÈS ET DE MODIFICATION</Text>
          
          {/* Table Header */}
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderCell, styles.dateCol]}>DATE</Text>
            <Text style={[styles.tableHeaderCell, styles.diagnosticCol]}>DIAGNOSTIC</Text>
            <Text style={[styles.tableHeaderCell, styles.traitementCol]}>TRAITEMENT</Text>
            <Text style={[styles.tableHeaderCell, styles.observationCol]}>OBSERVATION</Text>
          </View>

          {/* Table Rows */}
          {journalData.map((row) => (
            <View key={row.id} style={styles.tableRow}>
              <Text style={[styles.tableCell, styles.dateCol]}>{row.date}</Text>
              <Text style={[styles.tableCell, styles.diagnosticCol]}>{row.diagnostic}</Text>
              <Text style={[styles.tableCell, styles.traitementCol]}>{row.traitement}</Text>
              <View style={[styles.observationCol, styles.observationCellContainer]}>
                <Text style={styles.tableCellText}>{row.observation}</Text>
                {row.observation && (
                  <TouchableOpacity style={styles.deleteIcon}>
                    <Ionicons name="trash-outline" size={16} color="#9ca3af" />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtonsContainer}>
          <TouchableOpacity 
            style={styles.actionButtonPrimary}
            onPress={handleAjouterDiagnostic}
          >
            <View style={styles.actionButtonIcon}>
              <Ionicons name="add-circle" size={20} color="#ffffff" />
            </View>
            <Text style={styles.actionButtonPrimaryText}>Ajouter diagnostle</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionButtonSecondary}
            onPress={handleModifier}
          >
            <View style={styles.actionButtonIcon}>
              <Ionicons name="create-outline" size={20} color="#6b7280" />
            </View>
            <Text style={styles.actionButtonSecondaryText}>Modifier</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionButtonSecondary}
            onPress={handleSupprimer}
          >
            <View style={styles.actionButtonIcon}>
              <Ionicons name="trash-outline" size={20} color="#6b7280" />
            </View>
            <Text style={styles.actionButtonSecondaryText}>Supprimer</Text>
          </TouchableOpacity>
        </View>

        {/* Retour Button */}
        <TouchableOpacity 
          style={styles.retourButton}
          onPress={handleRetour}
        >
          <Ionicons name="arrow-back" size={24} color="#374151" />
          <Text style={styles.retourText}>Retour</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Modal Ajouter Diagnostic */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>AJOUTER UN DIAGNSTIC</Text>
            </View>

            <View style={styles.modalBody}>
              <Text style={styles.inputLabel}>Diagnostic</Text>
              <TextInput
                style={styles.input}
                value={diagnostic}
                onChangeText={setDiagnostic}
                placeholder=""
                placeholderTextColor="#9ca3af"
              />

              <Text style={styles.inputLabel}>Dr. Martin</Text>
              <View style={styles.inputWithIcon}>
                <TextInput
                  style={styles.inputDropdown}
                  value={docteur}
                  onChangeText={setDocteur}
                  editable={false}
                />
                <Ionicons name="chevron-down" size={20} color="#9ca3af" style={styles.dropdownIcon} />
              </View>

              <Text style={styles.inputLabel}>Date: Aujourthui (2023-10-26)</Text>
              <View style={styles.dateDisplay}>
                <Text style={styles.dateText}>2023-10-26</Text>
              </View>

              <TouchableOpacity 
                style={styles.enregistrerButton}
                onPress={handleEnregistrer}
              >
                <Text style={styles.enregistrerText}>Engerisrer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#1e3a5f',
  },
  header: {
    backgroundColor: '#1e3a5f',
    paddingTop: 20,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  logo: {
    marginRight: 12,
  },
  logoCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  crossH: {
    position: 'absolute',
    width: 20,
    height: 4,
    backgroundColor: '#ffffff',
    borderRadius: 2,
  },
  crossV: {
    position: 'absolute',
    width: 4,
    height: 20,
    backgroundColor: '#ffffff',
    borderRadius: 2,
  },
  headerTextContainer: {
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
    lineHeight: 20,
  },
  headerSubtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  scrollView: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  tableContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tableTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    paddingBottom: 8,
    marginBottom: 8,
  },
  tableHeaderCell: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
  },
  dateCol: {
    width: '22%',
  },
  diagnosticCol: {
    width: '28%',
  },
  traitementCol: {
    width: '25%',
  },
  observationCol: {
    width: '25%',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  tableCell: {
    fontSize: 12,
    color: '#374151',
  },
  observationCellContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tableCellText: {
    fontSize: 12,
    color: '#374151',
    flex: 1,
  },
  deleteIcon: {
    padding: 2,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  actionButtonPrimary: {
    flex: 1,
    backgroundColor: '#10b981',
    borderRadius: 20,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonSecondary: {
    flex: 1,
    backgroundColor: '#d1d5db',
    borderRadius: 20,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonIcon: {
    marginRight: 6,
  },
  actionButtonPrimaryText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#ffffff',
  },
  actionButtonSecondaryText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
  },
  retourButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingVertical: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  retourText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    width: '100%',
    maxWidth: 400,
    overflow: 'hidden',
  },
  modalHeader: {
    backgroundColor: '#2c5282',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
  },
  modalBody: {
    padding: 20,
  },
  inputLabel: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 14,
    color: '#1f2937',
  },
  inputWithIcon: {
    position: 'relative',
  },
  inputDropdown: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    paddingRight: 40,
    fontSize: 14,
    color: '#1f2937',
  },
  dropdownIcon: {
    position: 'absolute',
    right: 16,
    top: 14,
  },
  dateDisplay: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  dateText: {
    fontSize: 14,
    color: '#6b7280',
  },
  enregistrerButton: {
    backgroundColor: '#10b981',
    borderRadius: 8,
    paddingVertical: 14,
    marginTop: 24,
    alignItems: 'center',
  },
  enregistrerText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#ffffff',
  },
});