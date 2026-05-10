// app/cni-view.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  ActivityIndicator,
  Modal,
  TextInput,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { documentAPI, patientAPI } from '../services/api';
import { API_URLS } from '../constants/api';

interface Document {
  id: number;
  type: string;
  nom: string;
  fichier: string;
  image: string;
  type_fichier: string;
  sous_type: string;
  taille_fichier: number;
  mime_type: string;
  statut: string;
  date_upload: string;
  created_at: string;
  updated_at: string;
}

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function CniViewScreen() {
  const router = useRouter();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedImageUri, setSelectedImageUri] = useState<string | null>(null);
  const [patientId, setPatientId] = useState<number | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [documentType, setDocumentType] = useState('piece_identite');
  const [subType, setSubType] = useState('recto');
  const [imageViewerVisible, setImageViewerVisible] = useState(false);
  const [selectedImageUrl, setSelectedImageUrl] = useState<string>('');
  const [hoveredImage, setHoveredImage] = useState<number | null>(null);
  const [orientation, setOrientation] = useState(Dimensions.get('window'));
  const [loadingImages, setLoadingImages] = useState<Set<number>>(new Set());

  // Types de documents disponibles
  const documentTypes = [
    { value: 'piece_identite', label: 'Pièce d\'identité', icon: 'id-card' },
    { value: 'carte_assurance', label: 'Carte d\'assurance', icon: 'shield-checkmark' },
    { value: 'carte_groupe_sanguin', label: 'Carte de groupe sanguin', icon: 'water' },
    { value: 'justificatifs', label: 'Justificatifs', icon: 'document-text' },
  ];

  // Sous-types pour chaque document
  const subTypes = {
    piece_identite: [
      { value: 'recto', label: 'Recto' },
      { value: 'verso', label: 'Verso' },
      { value: 'photo', label: 'Photo' },
    ],
    carte_assurance: [
      { value: 'recto', label: 'Recto' },
      { value: 'verso', label: 'Verso' },
    ],
    carte_groupe_sanguin: [
      { value: 'document', label: 'Document' },
    ],
    justificatifs: [
      { value: 'document', label: 'Document' },
    ],
  };

  useEffect(() => {
    loadPatientId();
  }, []);

  useEffect(() => {
    if (patientId) {
      loadDocuments();
    }
  }, [patientId]);

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setOrientation(window);
    });

    return () => subscription?.remove();
  }, []);

  const loadPatientId = async () => {
    try {
      const profile = await patientAPI.getProfile();
      if (profile.patient_id) {
        setPatientId(profile.patient_id);
      }
    } catch (error) {
      console.error('Erreur récupération patient ID:', error);
    }
  };

  const loadDocuments = async () => {
    if (!patientId) {
      console.log('⚠️ Patient ID manquant pour charger les documents');
      return;
    }
    
    try {
      setLoading(true);
      console.log('📋 Chargement des documents pour patient ID:', patientId);
      
      // Test de connectivité d'abord
      console.log('🌐 Test de connectivité...');
      const testResponse = await fetch('https://picsum.photos/300/200');
      console.log('✅ Connectivité OK:', testResponse.status);
      
      const docs = await documentAPI.getPatientDocuments(patientId);
      console.log('📄 Documents récupérés:', docs);
      setDocuments(docs);
    } catch (error) {
      console.error('❌ Erreur chargement documents:', error);
      Alert.alert('Erreur', 'Impossible de charger les documents');
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission refusée',
          'Nous avons besoin de votre permission pour accéder à vos photos'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedImageUri(result.assets[0].uri);
        setModalVisible(true);
      }
    } catch (error) {
      console.error('Erreur sélection image:', error);
      Alert.alert('Erreur', 'Impossible de sélectionner l\'image');
    }
  };

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission refusée',
          'Nous avons besoin de votre permission pour accéder à la caméra'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedImageUri(result.assets[0].uri);
        setModalVisible(true);
      }
    } catch (error) {
      console.error('Erreur prise de photo:', error);
      Alert.alert('Erreur', 'Impossible de prendre la photo');
    }
  };

  const uploadDocument = async () => {
    if (!selectedImageUri || !patientId) {
      Alert.alert('Erreur', 'Image ou patient manquant');
      return;
    }

    try {
      setUploading(true);

      // Créer FormData
      const formData = new FormData();
      
      // Extraire le nom du fichier et le type
      const uriParts = selectedImageUri.split('.');
      const fileType = uriParts[uriParts.length - 1];
      
      formData.append('file', {
        uri: selectedImageUri,
        name: `${documentType}_${subType}_${Date.now()}.${fileType}`,
        type: `image/${fileType}`,
      } as any);

      // Ajouter les métadonnées
      formData.append('type', documentType);
      formData.append('sous_type', subType);
      formData.append('nom', `${documentTypes.find(dt => dt.value === documentType)?.label} - ${subTypes[documentType as keyof typeof subTypes]?.find(st => st.value === subType)?.label}`);

      // Upload
      const response = await documentAPI.uploadFile(formData);
      
      Alert.alert('Succès', 'Document uploadé avec succès');
      
      // Recharger la liste
      await loadDocuments();
      
      // Reset
      setSelectedImageUri(null);
      setModalVisible(false);
      
    } catch (error) {
      console.error('Erreur upload document:', error);
      Alert.alert('Erreur', 'Impossible d\'uploader le document');
    } finally {
      setUploading(false);
    }
  };

  const deleteDocument = async (documentId: number) => {
    Alert.alert(
      'Supprimer le document',
      'Êtes-vous sûr de vouloir supprimer ce document ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await documentAPI.deleteDocument(documentId);
              Alert.alert('Succès', 'Document supprimé');
              await loadDocuments();
            } catch (error) {
              console.error('Erreur suppression:', error);
              Alert.alert('Erreur', 'Impossible de supprimer le document');
            }
          },
        },
      ]
    );
  };

  const showImageOptions = () => {
    Alert.alert(
      'Ajouter un document',
      'Choisissez une option',
      [
        { text: 'Prendre une photo', onPress: takePhoto },
        { text: 'Choisir dans la galerie', onPress: pickImage },
        { text: 'Annuler', style: 'cancel' },
      ]
    );
  };

  const openImageViewer = (imageUrl: string) => {
    setSelectedImageUrl(imageUrl);
    setImageViewerVisible(true);
  };

  const closeImageViewer = () => {
    setImageViewerVisible(false);
    setSelectedImageUrl('');
  };

  const getDocumentsByType = (type: string) => {
    return documents.filter(doc => doc.type === type);
  };

  const resolveImageUrl = (rawPath?: string) => {
    if (!rawPath) {
      console.log('⚠️ Chemin d\'image vide');
      return 'https://via.placeholder.com/400x200/FF6B6B/FFFFFF?text=Image+Manquante';
    }
    
    console.log('🔍 Chemin brut:', rawPath);
    console.log('🌐 URL de base:', API_URLS.SERVER);
    console.log('📏 Longueur du chemin:', rawPath.length);
    
    // Vérifier si le chemin semble tronqué (se termine par des caractères incomplets)
    const isTruncated = rawPath.length > 0 && !rawPath.match(/\.(jpg|jpeg|png|gif|pdf)$/i);
    if (isTruncated) {
      console.warn('⚠️ Chemin potentiellement tronqué détecté:', rawPath);
    }
    
    if (rawPath.startsWith('http://') || rawPath.startsWith('https://')) {
      console.log('✅ URL complète détectée:', rawPath);
      return rawPath;
    }
    
    // Normaliser le chemin
    let normalized = rawPath;
    if (!normalized.startsWith('/')) {
      normalized = `/${normalized}`;
    }
    
    // S'assurer que le chemin commence par /uploads/document/
    if (!normalized.startsWith('/uploads/document/')) {
      console.warn('⚠️ Chemin ne commence pas par /uploads/document/, reconstruction...');
      // Essayer de reconstruire le chemin à partir du nom de fichier
      const fileName = rawPath.split('/').pop() || rawPath;
      normalized = `/uploads/document/${fileName}`;
      console.log('🔧 Chemin reconstruit:', normalized);
    }
    
    const fullUrl = `${API_URLS.SERVER}${normalized}`;
    console.log('🔗 URL finale construite:', fullUrl);
    
    return fullUrl;
  };

  const testImageUrl = async (url: string) => {
    try {
      const response = await fetch(url, { method: 'HEAD' });
      console.log('🧪 Test URL:', url, 'Status:', response.status);
      return response.ok;
    } catch (error) {
      console.error('❌ Erreur test URL:', url, error);
      return false;
    }
  };

  const getImageDimensions = () => {
    const cardPadding = 40; // 20px de chaque côté
    const currentWidth = orientation.width;
    const currentHeight = orientation.height;
    const imageWidth = currentWidth - cardPadding;
    
    // Ajuster la hauteur selon l'orientation et le type d'écran
    let imageHeight;
    if (currentWidth > currentHeight) {
      // Mode paysage
      imageHeight = Math.min(imageWidth * 0.4, 200);
    } else {
      // Mode portrait
      imageHeight = Math.min(imageWidth * 0.6, 250);
    }
    
    console.log('📱 Dimensions écran actuelles:', { width: currentWidth, height: currentHeight });
    console.log('🖼️ Dimensions image calculées:', { width: imageWidth, height: imageHeight });
    
    return {
      width: imageWidth,
      height: imageHeight,
    };
  };

  const renderDocumentCard = (type: string, title: string, icon: string) => {
    const typeDocuments = getDocumentsByType(type);
    const maxImages = 2;
    const imageDimensions = getImageDimensions();
    
    return (
      <View key={type} style={styles.documentCard}>
        <View style={styles.documentHeader}>
          <View style={styles.documentTitleContainer}>
            <Ionicons name={icon as any} size={24} color="#17A2B8" />
            <Text style={styles.documentTitle}>{title}</Text>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.imageCounter}>
              {typeDocuments.length}/{maxImages}
            </Text>
            <TouchableOpacity 
              style={[
                styles.addButton,
                typeDocuments.length >= maxImages && styles.addButtonDisabled
              ]}
              onPress={showImageOptions}
              disabled={typeDocuments.length >= maxImages}
            >
              <Ionicons 
                name="add" 
                size={20} 
                color={typeDocuments.length >= maxImages ? "#ccc" : "#17A2B8"} 
              />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.imagesGrid}>
          {/* Images existantes */}
          {typeDocuments.map((doc, index) => {
            const imageUrl = resolveImageUrl(doc.image || (doc as any).fichier);
            console.log('🖼️ Affichage image:', imageUrl);
            console.log('📄 Document complet:', doc);
            
            return (
              <View key={doc.id} style={styles.imageCard}>
                <TouchableOpacity 
                  onPress={() => openImageViewer(imageUrl)}
                  style={styles.imageTouchable}
                  onPressIn={() => setHoveredImage(doc.id)}
                  onPressOut={() => setHoveredImage(null)}
                >
                  <Image
                    source={{ uri: imageUrl }}
                    style={styles.gridImage}
                    resizeMode="cover"
                    onError={(error) => {
                      console.error('❌ Erreur chargement image:', error.nativeEvent.error);
                      console.error('❌ URL qui a échoué:', imageUrl);
                      setLoadingImages(prev => {
                        const newSet = new Set(prev);
                        newSet.delete(doc.id);
                        return newSet;
                      });
                      testImageUrl(imageUrl);
                    }}
                    onLoad={() => {
                      console.log('✅ Image chargée avec succès:', imageUrl);
                      setLoadingImages(prev => {
                        const newSet = new Set(prev);
                        newSet.delete(doc.id);
                        return newSet;
                      });
                    }}
                    onLoadStart={() => {
                      console.log('🔄 Début du chargement:', imageUrl);
                      setLoadingImages(prev => new Set(prev).add(doc.id));
                    }}
                    onLoadEnd={() => {
                      console.log('🏁 Fin du chargement:', imageUrl);
                    }}
                  />
                  
                  {/* Indicateur de chargement */}
                  {loadingImages.has(doc.id) && (
                    <View style={styles.imageLoadingOverlay}>
                      <ActivityIndicator size="large" color="#17A2B8" />
                      <Text style={styles.loadingText}>Chargement...</Text>
                    </View>
                  )}
                  
                  {/* Overlay au survol */}
                  <View style={[
                    styles.imageOverlay,
                    hoveredImage === doc.id && styles.imageOverlayVisible
                  ]}>
                    <Ionicons name="eye" size={24} color="#FFFFFF" />
                    <Text style={styles.overlayText}>Appuyer pour agrandir</Text>
                  </View>
                  
                  {/* Actions sur l'image */}
                  <View style={[
                    styles.imageActions,
                    hoveredImage === doc.id && styles.imageActionsVisible
                  ]}>
                    <TouchableOpacity 
                      style={styles.actionButton}
                      onPress={() => {
                        Alert.alert('Modifier', 'Fonctionnalité à implémenter');
                      }}
                    >
                      <Ionicons name="create-outline" size={18} color="#17A2B8" />
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={styles.actionButton}
                      onPress={() => deleteDocument(doc.id)}
                    >
                      <Ionicons name="trash-outline" size={18} color="#E74C3C" />
                    </TouchableOpacity>
                  </View>
                  
                  {/* Label du document */}
                  <View style={styles.imageLabelContainer}>
                    <Text style={styles.imageLabel}>{doc.sous_type}</Text>
                  </View>
                </TouchableOpacity>
              </View>
            );
          })}
          
          {/* Placeholders pour les images manquantes */}
          {Array.from({ length: maxImages - typeDocuments.length }).map((_, index) => (
            <View key={`placeholder-${index}`} style={styles.placeholderCard}>
              <TouchableOpacity 
                style={styles.placeholderButton}
                onPress={showImageOptions}
                disabled={typeDocuments.length >= maxImages}
              >
                <Ionicons name="add" size={32} color="#ccc" />
                <Text style={styles.placeholderText}>Ajouter une image</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mes Documents</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={loadDocuments} style={styles.refreshButton}>
            <Ionicons name="refresh" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={async () => {
              if (documents.length > 0) {
                const testUrl = resolveImageUrl(documents[0].image || (documents[0] as any).fichier);
                console.log('🧪 Test URL:', testUrl);
                
                // Tester la connectivité
                const isAccessible = await testImageUrl(testUrl);
                
                Alert.alert(
                  'Test URL', 
                  `URL: ${testUrl}\n\nAccessible: ${isAccessible ? '✅ Oui' : '❌ Non'}\n\nLongueur: ${testUrl.length} caractères`
                );
              } else {
                Alert.alert('Aucun document', 'Aucun document à tester');
              }
            }} 
            style={styles.testButton}
          >
            <Ionicons name="bug" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#17A2B8" />
            <Text style={styles.loadingText}>Chargement des documents...</Text>
          </View>
        ) : (
          <>
            {documents.length > 0 && (
              <View style={styles.debugInfo}>
                <Text style={styles.debugText}>
                  📄 {documents.length} document(s) chargé(s) de la base de données
                </Text>
                <Text style={styles.debugText}>
                  🔗 URL de base: {API_URLS.SERVER}
                </Text>
                <Text style={styles.debugText}>
                  📱 Écran: {orientation.width}x{orientation.height} ({orientation.width > orientation.height ? 'Paysage' : 'Portrait'})
                </Text>
                <Text style={styles.debugText}>
                  🖼️ Images: {getImageDimensions().width}x{getImageDimensions().height}px
                </Text>
                {documents.slice(0, 2).map((doc, idx) => (
                  <Text key={idx} style={styles.debugText}>
                    📁 Doc {idx + 1}: {doc.type} - {doc.image}
                  </Text>
                ))}
              </View>
            )}
            {documentTypes.map(docType => 
              renderDocumentCard(
                docType.value, 
                docType.label, 
                docType.icon
              )
            )}
          </>
        )}
      </ScrollView>

      {/* Modal pour sélectionner le type de document */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Type de document</Text>
            
            <Text style={styles.modalLabel}>Catégorie:</Text>
            <View style={styles.typeSelector}>
              {documentTypes.map(type => (
                <TouchableOpacity
                  key={type.value}
                  style={[
                    styles.typeOption,
                    documentType === type.value && styles.typeOptionSelected
                  ]}
                  onPress={() => setDocumentType(type.value)}
                >
                  <Ionicons 
                    name={type.icon as any} 
                    size={20} 
                    color={documentType === type.value ? "#FFFFFF" : "#17A2B8"} 
                  />
                  <Text style={[
                    styles.typeOptionText,
                    documentType === type.value && styles.typeOptionTextSelected
                  ]}>
                    {type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.modalLabel}>Type:</Text>
            <View style={styles.subTypeSelector}>
              {subTypes[documentType as keyof typeof subTypes]?.map(subTypeOption => (
                  <TouchableOpacity 
                  key={subTypeOption.value}
                  style={[
                    styles.subTypeOption,
                    subType === subTypeOption.value && styles.subTypeOptionSelected
                  ]}
                  onPress={() => setSubType(subTypeOption.value)}
                >
                  <Text style={[
                    styles.subTypeOptionText,
                    subType === subTypeOption.value && styles.subTypeOptionTextSelected
                  ]}>
                    {subTypeOption.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalActions}>
                      <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => {
                  setModalVisible(false);
                  setSelectedImageUri(null);
                }}
              >
                <Text style={styles.cancelButtonText}>Annuler</Text>
                      </TouchableOpacity>
              
                      <TouchableOpacity 
                style={[styles.uploadButton, uploading && styles.uploadButtonDisabled]}
                onPress={uploadDocument}
                disabled={uploading}
              >
                {uploading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.uploadButtonText}>Uploader</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
              </View>
      </Modal>

      {/* Modal de visualisation d'image en plein écran */}
      <Modal
        visible={imageViewerVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={closeImageViewer}
      >
        <View style={styles.imageViewerOverlay}>
          <TouchableOpacity 
            style={styles.imageViewerCloseArea}
            onPress={closeImageViewer}
            activeOpacity={1}
          >
            <View style={styles.imageViewerContainer}>
                    <TouchableOpacity 
                style={styles.imageViewerCloseButton}
                onPress={closeImageViewer}
                    >
                <Ionicons name="close" size={30} color="#FFFFFF" />
              </TouchableOpacity>
              
                      <Image 
                source={{ uri: selectedImageUrl }}
                style={styles.fullScreenImage}
                resizeMode="contain"
                onError={(error) => {
                  console.error('❌ Erreur chargement image plein écran:', error.nativeEvent.error);
                }}
              />
              
              <View style={styles.imageViewerActions}>
                        <TouchableOpacity 
                  style={styles.imageViewerActionButton}
                  onPress={() => {
                    // TODO: Partager l'image
                    Alert.alert('Partager', 'Fonctionnalité de partage à implémenter');
                  }}
                >
                  <Ionicons name="share" size={24} color="#FFFFFF" />
                  <Text style={styles.imageViewerActionText}>Partager</Text>
                        </TouchableOpacity>
                
                        <TouchableOpacity 
                  style={styles.imageViewerActionButton}
                  onPress={() => {
                    // TODO: Télécharger l'image
                    Alert.alert('Télécharger', 'Fonctionnalité de téléchargement à implémenter');
                  }}
                >
                  <Ionicons name="download" size={24} color="#FFFFFF" />
                  <Text style={styles.imageViewerActionText}>Télécharger</Text>
                        </TouchableOpacity>
                      </View>
            </View>
          </TouchableOpacity>
            </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    backgroundColor: '#17A2B8',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingTop: 50,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  refreshButton: {
    padding: 5,
    marginRight: 10,
  },
  testButton: {
    padding: 5,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  debugInfo: {
    backgroundColor: '#E8F5E8',
    padding: 10,
    borderRadius: 8,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  debugText: {
    fontSize: 14,
    color: '#2E7D32',
    fontWeight: '500',
  },
  documentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  documentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  documentTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  documentTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
    color: '#333',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  imageCounter: {
    fontSize: 14,
    fontWeight: '600',
    color: '#17A2B8',
    marginRight: 12,
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    minWidth: 40,
    textAlign: 'center',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F8FF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#17A2B8',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  addButtonDisabled: {
    backgroundColor: '#F5F5F5',
    shadowOpacity: 0,
    elevation: 0,
  },
  // Nouvelle grille d'images
  imagesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  imageCard: {
    width: '48%',
    marginBottom: 12,
    position: 'relative',
  },
  gridImage: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  placeholderCard: {
    width: '48%',
    marginBottom: 12,
    height: 180,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
    backgroundColor: '#FAFAFA',
  },
  placeholderButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  placeholderText: {
    marginTop: 8,
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
  imageActions: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    opacity: 0,
    transform: [{ scale: 0.8 }],
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  imageActionsVisible: {
    opacity: 1,
    transform: [{ scale: 1 }],
  },
  imageLabelContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  imageLabel: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  noDocumentsContainer: {
    width: '100%',
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E9ECEF',
    borderStyle: 'dashed',
  },
  noDocumentsText: {
    fontSize: 16,
    color: '#6C757D',
    textAlign: 'center',
    fontWeight: '500',
    marginTop: 10,
  },
  noDocumentsSubText: {
    fontSize: 12,
    color: '#ADB5BD',
    textAlign: 'center',
    marginTop: 5,
  },
  imageTouchable: {
    position: 'relative',
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(23, 162, 184, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    opacity: 0,
    transform: [{ scale: 0.9 }],
  },
  imageOverlayVisible: {
    opacity: 1,
    transform: [{ scale: 1 }],
  },
  overlayText: {
    color: '#FFFFFF',
    fontSize: 12,
    marginTop: 5,
    fontWeight: '500',
  },
  imageLoadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  imageViewerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageViewerCloseArea: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageViewerContainer: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  imageViewerCloseButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullScreenImage: {
    width: '100%',
    height: '80%',
    maxWidth: '100%',
    maxHeight: '80%',
  },
  imageViewerActions: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageViewerActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    marginHorizontal: 10,
  },
  imageViewerActionText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  modalLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  typeSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  typeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#17A2B8',
    marginRight: 8,
    marginBottom: 8,
  },
  typeOptionSelected: {
    backgroundColor: '#17A2B8',
  },
  typeOptionText: {
    marginLeft: 5,
    fontSize: 14,
    color: '#17A2B8',
  },
  typeOptionTextSelected: {
    color: '#FFFFFF',
  },
  subTypeSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  subTypeOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#17A2B8',
    marginRight: 8,
    marginBottom: 8,
  },
  subTypeOptionSelected: {
    backgroundColor: '#17A2B8',
  },
  subTypeOptionText: {
    fontSize: 14,
    color: '#17A2B8',
  },
  subTypeOptionTextSelected: {
    color: '#FFFFFF',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    marginRight: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
  },
  uploadButton: {
    flex: 1,
    paddingVertical: 12,
    marginLeft: 10,
    borderRadius: 8,
    backgroundColor: '#17A2B8',
    alignItems: 'center',
  },
  uploadButtonDisabled: {
    backgroundColor: '#ccc',
  },
  uploadButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
});