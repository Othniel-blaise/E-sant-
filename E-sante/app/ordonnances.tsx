// // app/ordonnances.tsx
// import React from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   SafeAreaView,
//   TouchableOpacity,
//   ScrollView,
//   Alert,
// } from 'react-native';
// import { useRouter } from 'expo-router';
// import { Ionicons } from '@expo/vector-icons';
// import * as FileSystem from 'expo-file-system';
// import * as Sharing from 'expo-sharing';

// // Données fictives des ordonnances
// const ordonnances = [
//   {
//     id: 1,
//     date: '25 août 2024',
//     medecin: 'Jean Meite',
//     specialite: 'Dermatologue',
//     pdfUrl: 'https://www.africau.edu/images/default/sample.pdf', // URL exemple
//   },
//   {
//     id: 2,
//     date: '10 septembre 2024',
//     medecin: 'Mellon Yao',
//     specialite: 'Médecin généraliste',
//     pdfUrl: 'https://www.africau.edu/images/default/sample.pdf',
//   },
//   {
//     id: 3,
//     date: '03 août 2024',
//     medecin: 'Paul Tantie',
//     specialite: 'Cardiologue',
//     pdfUrl: 'https://www.africau.edu/images/default/sample.pdf',
//   },
//   {
//     id: 4,
//     date: '20 juin 2024',
//     medecin: 'Lionel Yao',
//     specialite: 'Pédiatre',
//     pdfUrl: 'https://www.africau.edu/images/default/sample.pdf',
//   },
// ];

// export default function OrdonnancesScreen() {
//   const router = useRouter();

//   // Fonction pour télécharger le PDF
//   const handleDownload = async (ordonnance) => {
//     try {
//       Alert.alert(
//         'Téléchargement',
//         `Téléchargement de l'ordonnance de ${ordonnance.medecin}...`,
//         [{ text: 'OK' }]
//       );

//       // Code pour télécharger réellement le PDF
//       // const fileUri = FileSystem.documentDirectory + `ordonnance_${ordonnance.id}.pdf`;
//       // const { uri } = await FileSystem.downloadAsync(ordonnance.pdfUrl, fileUri);
//       // await Sharing.shareAsync(uri);
      
//       console.log('Téléchargement:', ordonnance);
//     } catch (error) {
//       Alert.alert('Erreur', 'Impossible de télécharger le fichier');
//     }
//   };

//   // Fonction pour visualiser le PDF
//   const handleView = (Ordonnance) => {
//     // Navigation vers une page de visualisation PDF
//     router.push({
//       pathname: '/pdf-viewer',
//       params: { 
//         url: ordonnance.pdfUrl,
//         titre: `Ordonnance - ${ordonnance.medecin}`
//       }
//     });
//   };

//   return (
//     <SafeAreaView style={styles.container}>
//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
//           <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Ordonnances</Text>
//         <View style={styles.placeholder} />
//       </View>

//       <ScrollView showsVerticalScrollIndicator={false}>
//         <View style={styles.content}>
//           {ordonnances.map((ordonnance) => (
//             <View key={ordonnance.id} style={styles.ordonnanceCard}>
//               {/* Date */}
//               <Text style={styles.dateText}>{ordonnance.date}</Text>

//               {/* Informations médecin */}
//               <Text style={styles.medecinName}>{ordonnance.medecin}</Text>
//               <Text style={styles.specialiteText}>{ordonnance.specialite}</Text>

//               {/* Bouton Télécharger */}
//               <TouchableOpacity
//                 style={styles.downloadButton}
//                 onPress={() => handleDownload(ordonnance)}
//               >
//                 <Ionicons name="download" size={20} color="#FFFFFF" />
//                 <Text style={styles.downloadButtonText}>Télécharger</Text>
//               </TouchableOpacity>

//               {/* Bouton Visualiser (optionnel) */}
//               <TouchableOpacity
//                 style={styles.viewButton}
//                 onPress={() => handleView(ordonnance)}
//               >
//                 <Ionicons name="eye" size={20} color="#17A2B8" />
//                 <Text style={styles.viewButtonText}>Visualiser</Text>
//               </TouchableOpacity>
//             </View>
//           ))}

//           {/* Message si pas d'ordonnances */}
//           {ordonnances.length === 0 && (
//             <View style={styles.emptyState}>
//               <Ionicons name="document-text-outline" size={80} color="#BDC3C7" />
//               <Text style={styles.emptyText}>Aucune ordonnance</Text>
//               <Text style={styles.emptySubtext}>
//                 Vos ordonnances apparaîtront ici
//               </Text>
//             </View>
//           )}
//         </View>
//       </ScrollView>

//       {/* Bouton flottant pour ajouter */}
//       <TouchableOpacity style={styles.floatingButton}>
//         <Ionicons name="add" size={28} color="#FFFFFF" />
//       </TouchableOpacity>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#F5F7FA',
//   },
//   header: {
//     backgroundColor: '#17A2B8',
//     paddingVertical: 15,
//     paddingHorizontal: 20,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//   },
//   backButton: {
//     padding: 5,
//   },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: 'bold',
//     color: '#FFFFFF',
//   },
//   placeholder: {
//     width: 34,
//   },
//   content: {
//     padding: 20,
//   },
//   ordonnanceCard: {
//     backgroundColor: '#FFFFFF',
//     borderRadius: 20,
//     padding: 20,
//     marginBottom: 20,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.1,
//     shadowRadius: 8,
//     elevation: 5,
//   },
//   dateText: {
//     fontSize: 14,
//     color: '#7F8C8D',
//     marginBottom: 10,
//   },
//   medecinName: {
//     fontSize: 22,
//     fontWeight: 'bold',
//     color: '#2C3E50',
//     marginBottom: 5,
//   },
//   specialiteText: {
//     fontSize: 16,
//     color: '#7F8C8D',
//     marginBottom: 20,
//   },
//   downloadButton: {
//     backgroundColor: '#17A2B8',
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     paddingVertical: 15,
//     borderRadius: 15,
//     marginBottom: 10,
//     shadowColor: '#17A2B8',
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.3,
//     shadowRadius: 5,
//     elevation: 3,
//   },
//   downloadButtonText: {
//     color: '#FFFFFF',
//     fontSize: 16,
//     fontWeight: 'bold',
//     marginLeft: 8,
//   },
//   viewButton: {
//     backgroundColor: '#FFFFFF',
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     paddingVertical: 15,
//     borderRadius: 15,
//     borderWidth: 2,
//     borderColor: '#17A2B8',
//   },
//   viewButtonText: {
//     color: '#17A2B8',
//     fontSize: 16,
//     fontWeight: 'bold',
//     marginLeft: 8,
//   },
//   emptyState: {
//     alignItems: 'center',
//     justifyContent: 'center',
//     paddingVertical: 60,
//   },
//   emptyText: {
//     fontSize: 20,
//     fontWeight: 'bold',
//     color: '#95A5A6',
//     marginTop: 20,
//   },
//   emptySubtext: {
//     fontSize: 14,
//     color: '#BDC3C7',
//     marginTop: 10,
//   },
//   floatingButton: {
//     position: 'absolute',
//     bottom: 30,
//     right: 30,
//     width: 60,
//     height: 60,
//     borderRadius: 30,
//     backgroundColor: '#17A2B8',
//     justifyContent: 'center',
//     alignItems: 'center',
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.3,
//     shadowRadius: 8,
//     elevation: 8,
//   },
// });