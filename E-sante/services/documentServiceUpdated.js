// // services/documentServiceUpdated.js
// import * as FileSystem from 'expo-file-system';
// import * as DocumentPicker from 'expo-document-picker';
// import { API_URL } from '../constants/api';

// // ========================================
// // GESTION DU STOCKAGE LOCAL
// // ========================================

// const getDocumentDirectory = (patientId, documentType) => {
//   return `${FileSystem.documentDirectory}documents/${patientId}/${documentType}/`;
// };

// const ensureDirectoryExists = async (directory) => {
//   const dirInfo = await FileSystem.getInfoAsync(directory);
//   if (!dirInfo.exists) {
//     await FileSystem.makeDirectoryAsync(directory, { intermediates: true });
//   }
// };

// const generateUniqueFileName = (originalName, type) => {
//   const timestamp = Date.now();
//   const extension = originalName.split('.').pop();
//   return `${type}_${timestamp}.${extension}`;
// };

// // ========================================
// // UPLOAD DE DOCUMENTS
// // ========================================

// export const uploadDocument = async (patientId, documentType, file, subType = 'document') => {
//   try {
//     console.log('📁 Upload document:', { patientId, documentType, subType });

//     // Créer le répertoire de destination
//     const directory = getDocumentDirectory(patientId, documentType);
//     await ensureDirectoryExists(directory);

//     // Générer un nom de fichier unique
//     const fileName = generateUniqueFileName(file.name, subType);
//     const filePath = directory + fileName;

//     // Copier le fichier vers le répertoire local
//     await FileSystem.copyAsync({
//       from: file.uri,
//       to: filePath
//     });

//     // Préparer les données pour l'API (adapté à la table documents existante)
//     const documentData = {
//       patient_id: patientId,
//       type: documentType,
//       nom: file.name,
//       fichier: fileName,
//       image: filePath, // Nouvelle colonne pour stocker le chemin
//       type_fichier: file.type?.startsWith('image/') ? 'image' : 'pdf',
//       sous_type: subType,
//       taille_fichier: file.size,
//       mime_type: file.mimeType
//     };

//     // Envoyer à l'API
//     const response = await fetch(`${API_URL}/documents/upload`, {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//         'Authorization': `Bearer ${await getToken()}`
//       },
//       body: JSON.stringify(documentData)
//     });

//     if (!response.ok) {
//       throw new Error('Erreur lors de l\'upload');
//     }

//     const result = await response.json();
//     console.log('✅ Document uploadé:', result);

//     return result;

//   } catch (error) {
//     console.error('❌ Erreur upload document:', error);
//     throw error;
//   }
// };

// // ========================================
// // RÉCUPÉRATION DES DOCUMENTS
// // ========================================

// export const getPatientDocuments = async (patientId) => {
//   try {
//     console.log('📋 Récupération documents patient:', patientId);

//     const response = await fetch(`${API_URL}/documents/patient/${patientId}`, {
//       headers: {
//         'Authorization': `Bearer ${await getToken()}`
//       }
//     });

//     if (!response.ok) {
//       throw new Error('Erreur lors de la récupération');
//     }

//     const documents = await response.json();
//     console.log('✅ Documents récupérés:', documents);

//     return documents;

//   } catch (error) {
//     console.error('❌ Erreur récupération documents:', error);
//     throw error;
//   }
// };

// export const getDocumentByType = async (patientId, documentType) => {
//   try {
//     const documents = await getPatientDocuments(patientId);
//     return documents.filter(doc => doc.type === documentType);
//   } catch (error) {
//     console.error('❌ Erreur récupération document par type:', error);
//     throw error;
//   }
// };

// // ========================================
// // SUPPRESSION DE DOCUMENTS
// // ========================================

// export const deleteDocument = async (documentId) => {
//   try {
//     console.log('🗑️ Suppression document:', documentId);

//     const response = await fetch(`${API_URL}/documents/${documentId}`, {
//       method: 'DELETE',
//       headers: {
//         'Authorization': `Bearer ${await getToken()}`
//       }
//     });

//     if (!response.ok) {
//       throw new Error('Erreur lors de la suppression');
//     }

//     console.log('✅ Document supprimé');
//     return true;

//   } catch (error) {
//     console.error('❌ Erreur suppression document:', error);
//     throw error;
//   }
// };

// // ========================================
// // GESTION DES IMAGES CNI
// // ========================================

// export const uploadCNIImage = async (patientId, imageType, file) => {
//   try {
//     console.log('🖼️ Upload image CNI:', { patientId, imageType });

//     const result = await uploadDocument(
//       patientId, 
//       'piece_identite', 
//       file, 
//       imageType
//     );

//     return result;

//   } catch (error) {
//     console.error('❌ Erreur upload image CNI:', error);
//     throw error;
//   }
// };

// export const getCNIImages = async (patientId) => {
//   try {
//     const documents = await getDocumentByType(patientId, 'piece_identite');
    
//     const images = {
//       photo: documents.find(doc => doc.sous_type === 'photo'),
//       chip: documents.find(doc => doc.sous_type === 'chip')
//     };

//     return images;

//   } catch (error) {
//     console.error('❌ Erreur récupération images CNI:', error);
//     throw error;
//   }
// };

// // ========================================
// // GESTION DES TYPES DE DOCUMENTS
// // ========================================

// export const getDocumentTypes = () => {
//   return [
//     { value: 'piece_identite', label: 'Pièce d\'identité' },
//     { value: 'carte_assurance', label: 'Carte d\'assurance' },
//     { value: 'justificatifs', label: 'Justificatifs' },
//     { value: 'autre', label: 'Autre' }
//   ];
// };

// export const getDocumentSubTypes = (documentType) => {
//   const subTypes = {
//     'piece_identite': [
//       { value: 'photo', label: 'Photo' },
//       { value: 'chip', label: 'Chip' },
//       { value: 'recto', label: 'Recto' },
//       { value: 'verso', label: 'Verso' }
//     ],
//     'carte_assurance': [
//       { value: 'recto', label: 'Recto' },
//       { value: 'verso', label: 'Verso' }
//     ],
//     'justificatifs': [
//       { value: 'document', label: 'Document' }
//     ],
//     'autre': [
//       { value: 'document', label: 'Document' }
//     ]
//   };
  
//   return subTypes[documentType] || [{ value: 'document', label: 'Document' }];
// };

// // ========================================
// // UTILITAIRES
// // ========================================

// const getToken = async () => {
//   try {
//     const AsyncStorage = require('@react-native-async-storage/async-storage').default;
//     return await AsyncStorage.getItem('token');
//   } catch (error) {
//     console.error('Erreur récupération token:', error);
//     return null;
//   }
// };

// export const formatFileSize = (bytes) => {
//   if (bytes === 0) return '0 Bytes';
//   const k = 1024;
//   const sizes = ['Bytes', 'KB', 'MB', 'GB'];
//   const i = Math.floor(Math.log(bytes) / Math.log(k));
//   return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
// };

// export const getFileIcon = (mimeType) => {
//   if (mimeType?.startsWith('image/')) {
//     return 'image';
//   } else if (mimeType === 'application/pdf') {
//     return 'document-text';
//   } else {
//     return 'document-outline';
//   }
// };

// // ========================================
// // GESTION DES MÉTADONNÉES
// // ========================================

// export const getDocumentMetadata = (document) => {
//   return {
//     id: document.id,
//     nom: document.nom,
//     type: document.type,
//     fichier: document.fichier,
//     image: document.image,
//     type_fichier: document.type_fichier,
//     sous_type: document.sous_type,
//     taille_fichier: document.taille_fichier,
//     mime_type: document.mime_type,
//     statut: document.statut,
//     date_upload: document.date_upload,
//     created_at: document.created_at,
//     updated_at: document.updated_at
//   };
// };
