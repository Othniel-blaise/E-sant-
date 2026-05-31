import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { request } from '../services/api';
import { getToken } from '../services/session';
import SpecialtyConsultationModal, { type ConsultationFormData } from '../components/SpecialtyConsultationModal';

type Patient = {
  patient_id: number;
  nom: string;
  prenom: string;
  sexe?: string | null;
  date_naissance?: string | null;
  telephone?: string | null;
  adresse?: string | null;
  ville?: string | null;
  photo?: string | null;
  groupe_sanguin?: string | null;
  taille?: number | null;
  poids?: number | null;
};

type Consultation = {
  id: number;
  patient_id: number;
  date_consultation: string;
  medecin: string | null;
  specialite: string | null;
  hopital: string | null;
  motif: string | null;
};

type DonneesMedicales = {
  groupe_sanguin?: string | null;
  taille?: number | null;
  poids?: number | null;
  created_at?: string;
  updated_at?: string;
};

type Ordonnance = {
  id: number;
  date_ordonnance: string;
  medecin: string | null;
  specialite: string | null;
  fichier_pdf?: string | null;
  statut: string;
};

type Allergie = {
  id: number;
  allergene: string;
  type_allergie: string | null;
  gravite: 'Legere' | 'Moderee' | 'Severe' | 'Critique' | null;
  symptomes: string | null;
  traitement: string | null;
};

// Couleur selon la gravité de l'allergie
function graviteStyle(gravite: string | null) {
  switch (gravite) {
    case 'Critique': return { backgroundColor: '#7f1d1d' };
    case 'Severe':   return { backgroundColor: '#b91c1c' };
    case 'Moderee':  return { backgroundColor: '#d97706' };
    default:         return { backgroundColor: '#6b7280' };
  }
}

export default function DossierPatient() {
  const router = useRouter();
  const { patientId, openConsult } = useLocalSearchParams<{ patientId?: string; openConsult?: string }>();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [donneesMedicales, setDonneesMedicales] = useState<DonneesMedicales | null>(null);
  const [ordonnances, setOrdonnances] = useState<Ordonnance[]>([]);
  const [allergies, setAllergies] = useState<Allergie[]>([]);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isCreatingConsult, setIsCreatingConsult] = useState<boolean>(false);
  const [showConsultModal, setShowConsultModal] = useState<boolean>(false);

  const handleBack = () => router.back();

  // Ouvre le modal consultation si on arrive depuis le scanner avec openConsult=1
  useEffect(() => {
    if (openConsult === '1') setShowConsultModal(true);
  }, [openConsult]);

  const load = async () => {
    try {
      if (!isRefreshing) setLoading(true);
      setError(null);
      if (!patientId) {
        setError('ID patient manquant');
        return;
      }
      const token = getToken();
      if (!token) {
        setError('Session expirée');
        return;
      }
      const data = await request<Patient>(`/api/hopital/patients/${patientId}`, 'GET', undefined, token);
      setPatient(data);
      const visits = await request<Consultation[]>(`/api/hopital/consultations/patient/${patientId}`, 'GET', undefined, token);
      setConsultations(visits);
      const medicalData = await request<DonneesMedicales>(`/api/hopital/patient/${patientId}/donnees-medicales`, 'GET', undefined, token);
      setDonneesMedicales(medicalData);
      const ords = await request<Ordonnance[]>(`/api/hopital/patient/${patientId}/ordonnances`, 'GET', undefined, token);
      setOrdonnances(ords);
      const allergData = await request<Allergie[]>(`/api/hopital/patient/${patientId}/allergies`, 'GET', undefined, token);
      setAllergies(allergData);
    } catch (e: any) {
      setError(e?.message || 'Erreur chargement patient');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, [patientId]);



  const handleActualiser = () => {
    setIsRefreshing(true);
    load();
  };

  const handleExporter = () => {
    console.log('Imprimer / Exporter en PDF');
  };

  const handleFaireConsultation = () => {
    setShowConsultModal(true);
  };
  const handlePreConsultation = () => {
    // P2 : pré-consultation infirmière — à implémenter
  };

  const handleCreateConsultation = async (data: ConsultationFormData) => {
    if (!patientId) return;
    try {
      setIsCreatingConsult(true);
      const token = getToken();
      if (!token) { setError('Session expirée'); return; }

      await request(`/api/hopital/consultations`, 'POST', {
        patient_id:         Number(patientId),
        date_consultation:  data.dateConsultation
          ? new Date(data.dateConsultation).toISOString()
          : new Date().toISOString(),
        motif:              data.motif || 'Consultation',
        specialite:         data.specialite || null,
        hopital:            data.hopital || null,
        diagnostic:         data.diagnostic || null,
        traitement:         data.traitement || null,
        notes:              data.notes || null,
        donnees_specifiques: Object.keys(data.donneesSpecifiques).length > 0
          ? data.donneesSpecifiques
          : null,
      }, token);

      await load();
      setShowConsultModal(false);
      router.push({ pathname: '/detail-consultations', params: { patientId } });
    } catch (e: any) {
      setError(e?.message || 'Erreur lors de la création de la consultation');
    } finally {
      setIsCreatingConsult(false);
    }
  };

  const handleFermer = () => {
    try {
      router.replace('/(tabs)/patients');
    } catch {
      router.back();
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#ffffff" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <View style={styles.headerLogoContainer}>
            <View style={styles.headerLogo}>
              <View style={styles.crossHorizontal} />
              <View style={styles.crossVertical} />
            </View>
          </View>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>HÔPITAL CONNECTÉ</Text>
            <Text style={styles.headerSubtitle}>DOSSIER PATIENT</Text>
          </View>
        </View>
        <View style={styles.placeholder} />
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* États de chargement / erreur */}
        {loading && (
          <View style={[styles.patientCard, { alignItems: 'center' }]}>
            <Text style={{ color: '#6b7280' }}>Chargement du dossier...</Text>
          </View>
        )}
        {error && !loading && (
          <View style={[styles.patientCard, { alignItems: 'center' }]}>
            <Text style={{ color: '#b91c1c' }}>{error}</Text>
          </View>
        )}

        {/* ══ ALERTE ALLERGIES ══ */}
        {allergies.length > 0 && (
          <View style={styles.allergyBanner}>
            <View style={styles.allergyBannerHeader}>
              <Ionicons name="warning" size={22} color="#ffffff" />
              <Text style={styles.allergyBannerTitle}>
                ⚠️ ALLERGIES CONNUES ({allergies.length})
              </Text>
            </View>
            {allergies.map((a) => (
              <View key={a.id} style={styles.allergyItem}>
                <View style={[styles.graviteBadge, graviteStyle(a.gravite)]}>
                  <Text style={styles.graviteText}>{a.gravite ?? '?'}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.allergyName}>{a.allergene}</Text>
                  {a.symptomes ? (
                    <Text style={styles.allergyDetail}>→ {a.symptomes}</Text>
                  ) : null}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Antécédents médicaux - résumé cliquable (dérivé des consultations) */}
        <TouchableOpacity 
          style={styles.section}
          onPress={() => router.push({ pathname: '/detail-Historique-medicale', params: { patientId } })}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Antécédents médicaux</Text>
            <View style={styles.headerRight}>
              {consultations.length > 0 && (
                <Text style={styles.badge}>{consultations.length}</Text>
              )}
              <Ionicons name="chevron-forward" size={20} color="#6b7280" />
            </View>
          </View>
          {consultations.length > 0 ? (
            <View style={styles.summaryContent}>
              {Array.from(
                new Set(
                  consultations
                    .map((c) => c.motif || c.specialite || 'Consultation')
                    .filter(Boolean)
                )
              )
                .slice(0, 3)
                .map((label, idx) => (
                  <Text key={`${label}-${idx}`} style={styles.summaryText}>
                    {label}
                  </Text>
                ))}
              {Array.from(
                new Set(
                  consultations
                    .map((c) => c.motif || c.specialite || 'Consultation')
                    .filter(Boolean)
                )
              ).length > 3 && (
                <Text style={styles.moreText}>
                  + {Array.from(
                    new Set(
                      consultations
                        .map((c) => c.motif || c.specialite || 'Consultation')
                        .filter(Boolean)
                    )
                  ).length - 3} autre(s)
                </Text>
              )}
            </View>
          ) : (
            <Text style={styles.noDataText}>Aucun antécédent trouvé</Text>
          )}
        </TouchableOpacity>

        {/* Patient Info Card */}
        <View style={styles.patientCard}>
          <View style={styles.patientHeader}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={40} color="#9ca3af" />
            </View>
            <View style={styles.patientHeaderInfo}>
              <Text style={styles.patientName}>
                {patient ? `${patient.prenom || ''} ${patient.nom || ''}`.trim() : '—'}
              </Text>
              <Text style={styles.patientDossier}>ID Patient : {patient?.patient_id ?? patientId ?? '—'}</Text>
            </View>
          </View>

          {/* Patient Details */}
          <View style={styles.patientDetails}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Sexe : {patient?.sexe ?? '—'}</Text>
              <Text style={styles.detailLabel}>Groupe sanguin : {patient?.groupe_sanguin ?? '—'}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Taille : {patient?.taille ?? '—'}</Text>
              <Text style={styles.detailLabel}>Poids : {patient?.poids ?? '—'}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Naissance : {patient?.date_naissance ?? '—'}</Text>
              <Text style={styles.detailLabel}>Téléphone : {patient?.telephone ?? '—'}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>
                Adresse : {patient?.adresse ? `${patient.adresse}${patient?.ville ? `, ${patient.ville}` : ''}` : '—'}
              </Text>
            </View>
          </View>

          {/* Allergies Alert (masqué par défaut - à afficher si API fournit des allergies) */}
          {/* {patient?.allergies && patient.allergies.length > 0 && (
            <View style={styles.allergyAlert}>
              <Ionicons name="warning" size={18} color="#ffffff" />
              <Text style={styles.allergyText}>Allergies : {patient.allergies.join(', ')}</Text>
            </View>
          )} */}

          {/* Last Update - masqué faute de champ dédié dans la réponse */}
          {/* {!!patient?.updated_at && (
            <View style={styles.lastUpdate}>
              <Text style={styles.lastUpdateText}>
                Dernière mise à jour : {new Date(patient.updated_at).toLocaleDateString('fr-FR')}
              </Text>
              <TouchableOpacity onPress={handleEdit}>
                <Ionicons name="pencil" size={18} color="#6b7280" />
              </TouchableOpacity>
            </View>
          )} */}
        </View>

        {/* Données médicales actuelles - Bouton cliquable */}
        <TouchableOpacity 
          style={styles.section}
          onPress={() => router.push({ pathname: '/detail-Historique-medicale', params: { patientId } })}
        >                                         
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Historique médicales </Text>
            <Ionicons name="chevron-forward" size={20} color="#6b7280" />
          </View>
          {donneesMedicales ? (
            <View style={styles.summaryContent}>
              <Text style={styles.summaryText}>
                Groupe sanguin: {donneesMedicales.groupe_sanguin || '—'}
              </Text>
              <Text style={styles.summaryText}>
                Taille: {donneesMedicales.taille ? `${donneesMedicales.taille} cm` : '—'} | Poids: {donneesMedicales.poids ? `${donneesMedicales.poids} kg` : '—'}
              </Text>
            </View>
          ) : (
            <Text style={styles.noDataText}>Aucune donnée disponible</Text>
          )}
        </TouchableOpacity>

        {/* Traitements en cours - Bouton cliquable */}
        <TouchableOpacity 
          style={styles.section}
          onPress={() => router.push({ pathname: '/detail-ordonnances', params: { patientId } })}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Traitements en cours</Text>
            <View style={styles.headerRight}>
              {ordonnances.length > 0 && (
                <Text style={styles.badge}>{ordonnances.length}</Text>
              )}
              <Ionicons name="chevron-forward" size={20} color="#6b7280" />
            </View>
          </View>
          {ordonnances.length > 0 ? (
            <View style={styles.summaryContent}>
              {ordonnances.slice(0, 2).map((ord) => (
                <Text key={ord.id} style={styles.summaryText}>
                  {new Date(ord.date_ordonnance).toLocaleDateString('fr-FR')} · {ord.specialite || 'Ordonnance'} · {ord.medecin || '—'}
                </Text>
              ))}
              {ordonnances.length > 2 && (
                <Text style={styles.moreText}>+ {ordonnances.length - 2} autre(s)</Text>
              )}
            </View>
          ) : (
            <Text style={styles.noDataText}>Aucune ordonnance active</Text>
          )}
        </TouchableOpacity>

        {/* Historique des visites - Bouton cliquable */}
        <TouchableOpacity 
          style={styles.section}
          onPress={() => router.push({ pathname: '/detail-consultations', params: { patientId } })}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Historique des visites</Text>
            <View style={styles.headerRight}>
              {consultations.length > 0 && (
                <Text style={styles.badge}>{consultations.length}</Text>
              )}
              <Ionicons name="chevron-forward" size={20} color="#6b7280" />
            </View>
          </View>
          {consultations.length === 0 ? (
            <Text style={styles.noDataText}>Aucune consultation trouvée</Text>
          ) : (
            <View style={styles.summaryContent}>
              {consultations.slice(0, 2).map((c) => (
                <View key={c.id} style={styles.summaryItem}>
                  <Text style={styles.summaryText}>
                    {new Date(c.date_consultation).toLocaleDateString('fr-FR')} · {c.specialite || 'Consultation'}
                  </Text>
                  <Text style={[styles.summaryText, { color: '#6b7280', fontSize: 13 }]}>
                    {c.medecin || '—'} {c.hopital ? `· ${c.hopital}` : ''}
                  </Text>
                </View>
              ))}
              {consultations.length > 2 && (
                <Text style={styles.moreText}>+ {consultations.length - 2} autre(s)</Text>
              )}
            </View>
          )}
        </TouchableOpacity>
        

        {/* Boutons d'action globaux */}
        <View style={styles.actionsSection}>
          <Text style={styles.actionsSectionTitle}>
          
          </Text>

          <TouchableOpacity 
            style={[styles.actionButton, styles.actionButtonGreen]}
            onPress={handleFaireConsultation}
            disabled={isCreatingConsult}
          >
            <Ionicons name="medical" size={20} color="#ffffff" />
            <Text style={styles.actionButtonText}>
              {isCreatingConsult ? 'Création en cours...' : 'Faire une consultation'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionButton, styles.actionButtonGreen]}
            onPress={handlePreConsultation}
            disabled={isCreatingConsult}
          >
            <Ionicons name="medical" size={20} color="#ffffff" />
            <Text style={styles.actionButtonText}>
              {isCreatingConsult ? 'Création en cours...' : 'Pré-consultation'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionButton, styles.actionButtonGreen]}
            onPress={handleActualiser}
          >
            <Ionicons name="refresh" size={20} color="#ffffff" />
            <Text style={styles.actionButtonText}>Actualiser le dossier</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionButton, styles.actionButtonGreen]}
            onPress={handleExporter}
          >
            <Ionicons name="print" size={20} color="#ffffff" />
            <Text style={styles.actionButtonText}>Imprimer / Exporter en PDF</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionButton, styles.actionButtonGray]}
            onPress={handleFermer}
          >
            <Ionicons name="exit-outline" size={20} color="#4b5563" />
            <Text style={styles.actionButtonTextGray}>
              Fermer le dossier / Retour à liste
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      <SpecialtyConsultationModal
        visible={showConsultModal}
        onClose={() => setShowConsultModal(false)}
        onSubmit={handleCreateConsultation}
        isLoading={isCreatingConsult}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#2c5282',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  headerLogoContainer: {
    marginRight: 10,
  },
  headerLogo: {
    width: 32,
    height: 32,
    backgroundColor: '#10b981',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  crossHorizontal: {
    position: 'absolute',
    width: 18,
    height: 3,
    backgroundColor: '#ffffff',
    borderRadius: 2,
  },
  crossVertical: {
    position: 'absolute',
    width: 3,
    height: 18,
    backgroundColor: '#ffffff',
    borderRadius: 2,
  },
  headerTextContainer: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#ffffff',
    opacity: 0.9,
    marginTop: 2,
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 56,
  },
  patientCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  patientHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  patientHeaderInfo: {
    flex: 1,
  },
  patientName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 6,
  },
  patientDossier: {
    fontSize: 14,
    color: '#6b7280',
  },
  patientDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  detailLabel: {
    fontSize: 15,
    color: '#374151',
  },
  allergyAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dc2626',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 8,
    marginBottom: 16,
  },
  allergyText: {
    fontSize: 14,
    color: '#ffffff',
    fontWeight: '600',
    marginLeft: 8,
  },
  lastUpdate: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  lastUpdateText: {
    fontSize: 13,
    color: '#6b7280',
  },
  section: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 14,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    backgroundColor: '#17A2B8',
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: 'hidden',
  },
  summaryContent: {
    marginTop: 8,
  },
  summaryText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    marginBottom: 4,
  },
  summaryItem: {
    marginBottom: 8,
  },
  noDataText: {
    fontSize: 14,
    color: '#9ca3af',
    fontStyle: 'italic',
    marginTop: 8,
  },
  moreText: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 4,
    fontStyle: 'italic',
  },
  subsection: {
    marginBottom: 16,
  },
  subsectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  superscript: {
    fontSize: 11,
    lineHeight: 15,
  },
  listItem: {
    flexDirection: 'row',
    marginBottom: 8,
    paddingLeft: 10,
  },
  bullet: {
    fontSize: 14,
    color: '#374151',
    marginRight: 10,
    marginTop: 1,
  },
  listText: {
    fontSize: 14,
    color: '#4b5563',
    flex: 1,
    lineHeight: 22,
  },
  visitItem: {
    paddingVertical: 10,
    paddingLeft: 10,
  },
  visitText: {
    fontSize: 14,
    color: '#4b5563',
    lineHeight: 22,
  },
  actionsSection: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  actionsSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 10,
  },
  actionButtonGreen: {
    backgroundColor: '#10b981',
  },
  actionButtonGray: {
    backgroundColor: '#e5e7eb',
  },
  actionButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#ffffff',
    marginLeft: 10,
  },
  actionButtonTextGray: {
    fontSize: 15,
    fontWeight: '600',
    color: '#4b5563',
    marginLeft: 10,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 24,
    overflow: 'hidden',
  },
  modalHeader: {
    backgroundColor: '#2c5282',
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
  },
  modalBody: {
    padding: 16,
  },
  inputLabel: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#1f2937',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 16,
  },
  modalButton: {
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  modalCancel: {
    backgroundColor: '#e5e7eb',
  },
  modalCancelText: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '600',
  },
  modalConfirm: {
    backgroundColor: '#10b981',
  },
  modalConfirmText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  // ── Bandeau allergies ─────────────────────────────────────────────────────
  allergyBanner: {
    backgroundColor: '#7f1d1d',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderLeftWidth: 5,
    borderLeftColor: '#fca5a5',
  },
  allergyBannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  allergyBannerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  allergyItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 8,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 8,
    padding: 10,
  },
  graviteBadge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    minWidth: 70,
    alignItems: 'center',
  },
  graviteText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  allergyName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 2,
  },
  allergyDetail: {
    fontSize: 13,
    color: '#fca5a5',
    fontStyle: 'italic',
  },
});