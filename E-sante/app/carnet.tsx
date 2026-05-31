// app/carnet.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { authAPI, patientAPI } from '../services/api';
import { API_URLS } from '../constants/api';

// Champs ENUM → options sélectionnables dans le modal
const FIELD_OPTIONS: Record<string, string[]> = {
  civilite:       ['Monsieur', 'Madame', 'Mademoiselle'],
  sexe:           ['Masculin', 'Feminin'],
  groupe_sanguin: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
};

const FIELD_LABELS: Record<string, string> = {
  civilite:       'Civilité',
  date_naissance: 'Date de naissance (AAAA-MM-JJ)',
  sexe:           'Sexe',
  telephone:      'Téléphone',
  ville:          'Ville',
  adresse:        'Adresse',
  groupe_sanguin: 'Groupe sanguin',
  poids:          'Poids (kg)',
  taille:         'Taille (cm)',
};

interface PatientData {
  id?: number;
  nom: string;
  prenom: string;
  photo?: string;
  civilite: string;
  date_naissance: string;
  sexe: string;
  telephone: string;
  adresse?: string;
  ville?: string;
  groupe_sanguin?: string;
  poids?: number;
  taille?: number;
}

export default function CarnetScreen() {
  const router = useRouter();
  const [patientData, setPatientData] = useState<PatientData | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingField, setEditingField] = useState<string>('');
  const [editValue, setEditValue] = useState<string>('');
  const [fullEditModalVisible, setFullEditModalVisible] = useState(false);
  const [editForm, setEditForm] = useState<PatientData | null>(null);

  useEffect(() => {
    const loadPatientData = async () => {
      try {
        setLoading(true);
        console.log('📋 Chargement des données du patient...');
        
        const currentUser = await authAPI.getCurrentUser();
        const profile = await patientAPI.getProfile();
        
        const mergedData = { ...currentUser, ...profile };
        console.log('✅ Données patient récupérées:', mergedData);
        setPatientData(mergedData);
      } catch (error) {
        console.error('Erreur chargement profil:', error);
        Alert.alert('Erreur', 'Impossible de charger les données du profil');
      } finally {
        setLoading(false);
      }
    };

    loadPatientData();
  }, []);

  const calculateAge = (birthDate: string) => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return `${age} ans`;
  };

  const pickImage = async () => {
    try {
      // Demander la permission
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission refusée',
          'Nous avons besoin de votre permission pour accéder à vos photos'
        );
        return;
      }

      // Ouvrir la galerie
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        await uploadPhoto(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Erreur sélection image:', error);
      Alert.alert('Erreur', 'Impossible de sélectionner l\'image');
    }
  };

  const takePhoto = async () => {
    try {
      // Demander la permission
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission refusée',
          'Nous avons besoin de votre permission pour accéder à la caméra'
        );
        return;
      }

      // Ouvrir la caméra
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        await uploadPhoto(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Erreur prise de photo:', error);
      Alert.alert('Erreur', 'Impossible de prendre la photo');
    }
  };

  const uploadPhoto = async (imageUri: string) => {
    try {
      setUploadingPhoto(true);

      // Créer un FormData pour l'upload
      const formData = new FormData();
      
      // Extraire le nom du fichier et le type
      const uriParts = imageUri.split('.');
      const fileType = uriParts[uriParts.length - 1];
      
      formData.append('photo', {
        uri: imageUri,
        name: `photo_${Date.now()}.${fileType}`,
        type: `image/${fileType}`,
      } as any);

      const response = await patientAPI.uploadPhoto(formData);

      // Mise à jour immédiate depuis la réponse (pas de re-fetch)
      if (response?.photo) {
        setPatientData(prev => prev ? { ...prev, photo: response.photo } : prev);
      }
      Alert.alert('Succès', 'Photo mise à jour avec succès');
    } catch (error) {
      console.error('Erreur upload photo:', error);
      Alert.alert('Erreur', 'Impossible de télécharger la photo');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const showPhotoOptions = () => {
    Alert.alert(
      'Photo de profil',
      'Choisissez une option',
      [
        {
          text: 'Prendre une photo',
          onPress: takePhoto,
        },
        {
          text: 'Choisir dans la galerie',
          onPress: pickImage,
        },
        {
          text: 'Annuler',
          style: 'cancel',
        },
      ],
      { cancelable: true }
    );
  };

  const handleEditField = (field: string, currentValue: string) => {
    setEditingField(field);
    setEditValue(currentValue);
    setEditModalVisible(true);
  };

  const handleSaveField = async () => {
    if (!patientData) return;

    try {
      console.log(`Mise à jour du champ ${editingField}:`, editValue);
      
      // Appel API pour mettre à jour le champ
      await patientAPI.updateField(editingField, editValue);
      
      // Recharger les données depuis la base
      const updatedProfile = await patientAPI.getProfile();
      const currentUser = await authAPI.getCurrentUser();
      const mergedData = { ...currentUser, ...updatedProfile };
      
      setPatientData(mergedData);
      setEditModalVisible(false);
      Alert.alert('Succès', 'Information mise à jour avec succès');
    } catch (error) {
      console.error('Erreur mise à jour:', error);
      Alert.alert('Erreur', 'Impossible de mettre à jour l\'information');
    }
  };

  const handleOpenFullEdit = () => {
    if (patientData) {
      setEditForm({ ...patientData });
      setFullEditModalVisible(true);
    }
  };

  const handleSaveFullForm = async () => {
    if (!editForm) return;

    try {
      console.log('Mise à jour complète du profil:', editForm);
      
      // Appel API pour mettre à jour tout le profil
      await patientAPI.updateProfile(editForm);
      
      // Recharger les données depuis la base
      const updatedProfile = await patientAPI.getProfile();
      const currentUser = await authAPI.getCurrentUser();
      const mergedData = { ...currentUser, ...updatedProfile };
      
      setPatientData(mergedData);
      setFullEditModalVisible(false);
      Alert.alert('Succès', 'Profil mis à jour avec succès');
    } catch (error) {
      console.error('Erreur mise à jour profil:', error);
      Alert.alert('Erreur', 'Impossible de mettre à jour le profil');
    }
  };

  const updateFormField = (field: keyof PatientData, value: string | number) => {
    if (editForm) {
      setEditForm({
        ...editForm,
        [field]: value
      });
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Mon carnet</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={[styles.container, styles.centerContent]}>
          <ActivityIndicator size="large" color="#17A2B8" />
          <Text style={styles.loadingText}>Chargement du carnet...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!patientData) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Mon carnet</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={[styles.container, styles.centerContent]}>
          <Ionicons name="person-outline" size={64} color="#7F8C8D" />
          <Text style={styles.noDataText}>Aucune donnée trouvée</Text>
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
        <Text style={styles.headerTitle}>Mon carnet</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Carte principale */}
          <View style={styles.mainCard}>
            {/* Photo et nom */}
            <View style={styles.profileSection}>
              <View style={styles.avatarContainer}>
                <Image
                  source={{
                    uri: patientData.photo
                      ? `${API_URLS.BASE}${patientData.photo}?t=${Date.now()}`
                      : 'https://i.pravatar.cc/150?img=12',
                  }}
                  style={styles.avatar}
                />
                <TouchableOpacity 
                  style={styles.cameraButton}
                  onPress={showPhotoOptions}
                  disabled={uploadingPhoto}
                >
                  {uploadingPhoto ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Ionicons name="camera" size={20} color="#FFFFFF" />
                  )}
                </TouchableOpacity>
              </View>
              <Text style={styles.userName}>{patientData.prenom} {patientData.nom}</Text>
            </View>

            {/* Informations personnelles */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Informations personnelles</Text>

              <View style={styles.infoRow}>
                <View style={styles.infoLeft}>
                  <Ionicons name="person" size={20} color="#7F8C8D" />
                  <Text style={styles.infoLabel}>Civilité</Text>
                </View>
                <View style={styles.infoRight}>
                  <Text style={styles.infoValue}>{patientData.civilite || 'Non spécifié'}</Text>
                  <TouchableOpacity 
                    style={styles.editIconButton}
                    onPress={() => handleEditField('civilite', patientData.civilite || '')}
                  >
                    <Ionicons name="create-outline" size={16} color="#17A2B8" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.infoRow}>
                <View style={styles.infoLeft}>
                  <Ionicons name="calendar" size={20} color="#7F8C8D" />
                  <Text style={styles.infoLabel}>Date de naissance</Text>
                </View>
                <View style={styles.infoRight}>
                  <Text style={styles.infoValue}>
                    {patientData.date_naissance
                      ? new Date(patientData.date_naissance).toLocaleDateString('fr-FR')
                      : 'Non renseigné'}
                  </Text>
                  <TouchableOpacity 
                    style={styles.editIconButton}
                    onPress={() => handleEditField('date_naissance', patientData.date_naissance)}
                  >
                    <Ionicons name="create-outline" size={16} color="#17A2B8" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.infoRow}>
                <View style={styles.infoLeft}>
                  <Ionicons name="male" size={20} color="#7F8C8D" />
                  <Text style={styles.infoLabel}>Sexe</Text>
                </View>
                <View style={styles.infoRight}>
                  <Text style={styles.infoValue}>{patientData.sexe || 'Non spécifié'}</Text>
                  <TouchableOpacity 
                    style={styles.editIconButton}
                    onPress={() => handleEditField('sexe', patientData.sexe || '')}
                  >
                    <Ionicons name="create-outline" size={16} color="#17A2B8" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.infoRow}>
                <View style={styles.infoLeft}>
                  <Ionicons name="call" size={20} color="#7F8C8D" />
                  <Text style={styles.infoLabel}>Téléphone</Text>
                </View>
                <View style={styles.infoRight}>
                  <Text style={styles.infoValue}>{patientData.telephone}</Text>
                  <TouchableOpacity 
                    style={styles.editIconButton}
                    onPress={() => handleEditField('telephone', patientData.telephone)}
                  >
                    <Ionicons name="create-outline" size={16} color="#17A2B8" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.infoRow}>
                <View style={styles.infoLeft}>
                  <Ionicons name="location" size={20} color="#7F8C8D" />
                  <Text style={styles.infoLabel}>Ville</Text>
                </View>
                <View style={styles.infoRight}>
                  <Text style={styles.infoValue}>{patientData.ville || 'Non spécifié'}</Text>
                  <TouchableOpacity 
                    style={styles.editIconButton}
                    onPress={() => handleEditField('ville', patientData.ville || '')}
                  >
                    <Ionicons name="create-outline" size={16} color="#17A2B8" />
                  </TouchableOpacity>
                </View>
              </View>

              
            </View>

            {/* Informations médicales */}      
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Informations médicales</Text>

              <View style={styles.infoRow}>
                <View style={styles.infoLeft}>
                  <Ionicons name="heart" size={20} color="#7F8C8D" />
                  <Text style={styles.infoLabel}>Groupe sanguin</Text>
                </View>
                <View style={styles.infoRight}>
                  <Text style={styles.infoValue}>{patientData.groupe_sanguin || 'Non spécifié'}</Text>
                  <TouchableOpacity 
                    style={styles.editIconButton}
                    onPress={() => handleEditField('groupe_sanguin', patientData.groupe_sanguin || '')}
                  >
                    <Ionicons name="create-outline" size={16} color="#17A2B8" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.infoRow}>
                <View style={styles.infoLeft}>
                  <Ionicons name="fitness" size={20} color="#7F8C8D" />
                  <Text style={styles.infoLabel}>Poids</Text>
                </View>
                <View style={styles.infoRight}>
                  <Text style={styles.infoValue}>
                    {patientData.poids ? `${patientData.poids} kg` : 'Non spécifié'}
                  </Text>
                  <TouchableOpacity 
                    style={styles.editIconButton}
                    onPress={() => handleEditField('poids', patientData.poids?.toString() || '')}
                  >
                    <Ionicons name="create-outline" size={16} color="#17A2B8" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.infoRow}>
                <View style={styles.infoLeft}>
                  <Ionicons name="resize" size={20} color="#7F8C8D" />
                  <Text style={styles.infoLabel}>Taille</Text>
                </View>
                <View style={styles.infoRight}>
                  <Text style={styles.infoValue}>
                    {patientData.taille ? `${patientData.taille} cm` : 'Non spécifié'}
                  </Text>
                  <TouchableOpacity 
                    style={styles.editIconButton}
                    onPress={() => handleEditField('taille', patientData.taille?.toString() || '')}
                  >
                    <Ionicons name="create-outline" size={16} color="#17A2B8" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Documents */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Documents</Text>

              {[
                { id: 1, nom: "Pièce d'identité", icon: 'card', type: 'piece-identite' },
                { id: 2, nom: "Carte d'assurance", icon: 'card-outline', type: 'carte-assurance' },
                { id: 3, nom: 'Justificatifs', icon: 'document-text', type: 'justificatifs' },
              ].map((doc) => (
                <TouchableOpacity 
                  key={doc.id} 
                  style={styles.documentRow}
                  onPress={() => router.push({
                    pathname: '/cni-view',
                    params: { documentType: doc.type }
                  })}
                >
                  <View style={styles.documentLeft}>
                    <Ionicons name={doc.icon as any} size={20} color="#17A2B8" />
                    <Text style={styles.documentText}>{doc.nom}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#BDC3C7" />
                </TouchableOpacity>
              ))}
            </View>

            {/* Bouton Modifier */}
            <TouchableOpacity style={styles.editButton} onPress={handleOpenFullEdit}>
              <Ionicons name="create-outline" size={20} color="#FFFFFF" />
              <Text style={styles.editButtonText}>Modifier / Mettre à jour</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Modal de modification d'un champ */}
      <Modal
        visible={editModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {FIELD_LABELS[editingField] || editingField}
            </Text>

            {/* Sélection par options pour les champs ENUM */}
            {FIELD_OPTIONS[editingField] ? (
              <View style={styles.optionsContainer}>
                {FIELD_OPTIONS[editingField].map((opt) => (
                  <TouchableOpacity
                    key={opt}
                    style={[styles.optionChip, editValue === opt && styles.optionChipSelected]}
                    onPress={() => setEditValue(opt)}
                  >
                    <Text style={[styles.optionChipText, editValue === opt && styles.optionChipTextSelected]}>
                      {opt}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              /* Champ texte libre pour les autres */
              <TextInput
                style={styles.modalInput}
                value={editValue}
                onChangeText={setEditValue}
                placeholder={FIELD_LABELS[editingField] || editingField}
                keyboardType={['poids', 'taille'].includes(editingField) ? 'numeric' : 'default'}
                autoFocus
              />
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSaveField}
              >
                <Text style={styles.saveButtonText}>Sauvegarder</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  mainCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 25,
    padding: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  profileSection: {
    alignItems: 'center',
    marginBottom: 30,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 15,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: '#17A2B8',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#17A2B8',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  userName: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 15,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  infoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  infoLabel: {
    fontSize: 15,
    color: '#7F8C8D',
    marginLeft: 10,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2C3E50',
  },
  infoRight: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'flex-end',
  },
  editIconButton: {
    padding: 8,
    marginLeft: 10,
    borderRadius: 20,
    backgroundColor: '#F0F8FF',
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
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 25,
    margin: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    marginBottom: 20,
    backgroundColor: '#F8F9FA',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  saveButton: {
    backgroundColor: '#17A2B8',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#7F8C8D',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  documentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  documentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  documentText: {
    fontSize: 15,
    color: '#2C3E50',
    marginLeft: 12,
    fontWeight: '500',
  },
  editButton: {
    backgroundColor: '#FF7043',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 15,
    marginTop: 10,
    shadowColor: '#FF7043',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 3,
  },
  editButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  fullModalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 25,
    margin: 20,
    width: '95%',
    maxWidth: 500,
    maxHeight: '90%',
  },
  formScrollView: {
    maxHeight: 400,
    marginBottom: 20,
  },
  formSection: {
    marginBottom: 25,
  },
  formSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    paddingBottom: 8,
  },
  formRow: {
    marginBottom: 15,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 8,
  },
  formInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    backgroundColor: '#F8F9FA',
    color: '#2C3E50',
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  optionChip: {
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#CBD5E0',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  optionChipSelected: {
    backgroundColor: '#17A2B8',
    borderColor: '#17A2B8',
  },
  optionChipText: {
    fontSize: 15,
    color: '#4A5568',
  },
  optionChipTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});