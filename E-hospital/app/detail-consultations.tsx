import React, { useEffect, useMemo, useState } from 'react';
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
 import { useLocalSearchParams, useRouter } from 'expo-router';
 import * as WebBrowser from 'expo-web-browser';
 import { request } from '../services/api';
 import { getToken } from '../services/session';

type Consultation = {
  id: number;
  patient_id: number;
  date_consultation: string;
  medecin: string | null;
  specialite: string | null;
  hopital: string | null;
  motif: string | null;
};

export default function DetailConsultations() {
  const router = useRouter();
  const { patientId } = useLocalSearchParams<{ patientId?: string }>();

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const [previewOpen, setPreviewOpen] = useState<boolean>(false);
  const [selected, setSelected] = useState<Consultation | null>(null);

  const [formMotif, setFormMotif] = useState<string>('');
  const [formSpecialite, setFormSpecialite] = useState<string>('');
  const [formHopital, setFormHopital] = useState<string>('');
  // La date/heure est imposée par le système (non éditable)
  const [displayNow, setDisplayNow] = useState<string>(new Date().toLocaleString('fr-FR'));
  const [saving, setSaving] = useState<boolean>(false);

  const canSave = useMemo(() => !!patientId && !!formMotif, [patientId, formMotif]);

  const handleBack = () => {
    router.back();
  };

  const openPreview = (c: Consultation) => {
    setSelected(c);
    setFormMotif(c.motif || 'Consultation');
    setFormSpecialite(c.specialite || '');
    setFormHopital(c.hopital || '');
    setDisplayNow(new Date().toLocaleString('fr-FR'));
    setPreviewOpen(true);
  };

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
      const rows = await request<Consultation[]>(
        `/api/hopital/consultations/patient/${patientId}`,
        'GET',
        undefined,
        token
      );
      setConsultations(rows);
    } catch (e: any) {
      setError(e?.message || 'Erreur chargement des consultations');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, [patientId]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    load();
  };

  const handleSaveFromPreview = async () => {
    if (!patientId || !canSave) return;
    try {
      setSaving(true);
      const token = getToken();
      if (!token) {
        setError('Session expirée');
        return;
      }
      await request(`/api/hopital/consultations`, 'POST', {
        patient_id: Number(patientId),
        // impose "maintenant" côté client
        date_consultation: new Date().toISOString(),
        motif: formMotif || 'Consultation',
        specialite: formSpecialite || null,
        hopital: formHopital || null,
      }, token);
      await load();
      setPreviewOpen(false);
    } catch (e: any) {
      setError(e?.message || 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const generateConsultationHtml = () => {
    const now = new Date().toLocaleString('fr-FR');
    const dateText = selected
      ? new Date(selected.date_consultation).toLocaleString('fr-FR')
      : now;
    return `
      <html>
        <head>
          <meta charset="utf-8" />
          <style>
            body { font-family: -apple-system, Segoe UI, Roboto, sans-serif; color: #111827; padding: 24px; }
            .header { display:flex; align-items:center; gap:12px; margin-bottom:24px; }
            .logo { width:36px; height:36px; background:#10b981; border-radius:6px; position:relative; }
            .logo::before{ content:''; position:absolute; width:20px; height:4px; background:#fff; border-radius:2px; top:16px; left:8px; }
            .logo::after{ content:''; position:absolute; width:4px; height:20px; background:#fff; border-radius:2px; top:8px; left:16px; }
            .title { font-size:18px; font-weight:700; color:#1f2937; }
            .subtitle { font-size:12px; color:#6b7280; }
            .section { border:1px solid #e5e7eb; border-radius:8px; padding:16px; margin-bottom:16px; }
            .label { font-size:12px; color:#6b7280; }
            .value { font-size:14px; color:#111827; font-weight:600; }
            .row { display:flex; justify-content:space-between; gap:12px; }
            .col { flex:1; }
            .footer { margin-top:24px; font-size:12px; color:#6b7280; text-align:center; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo"></div>
            <div>
              <div class="title">Hôpital Connecté</div>
              <div class="subtitle">Fiche de consultation</div>
            </div>
          </div>

          <div class="section">
            <div class="row">
              <div class="col">
                <div class="label">Date & heure</div>
                <div class="value">${now}</div>
              </div>
              <div class="col">
                <div class="label">Référence consultation</div>
                <div class="value">${selected ? selected.id : '—'}</div>
              </div>
            </div>
          </div>

          <div class="section">
            <div class="row">
              <div class="col">
                <div class="label">Motif</div>
                <div class="value">${formMotif || 'Consultation'}</div>
              </div>
              <div class="col">
                <div class="label">Spécialité</div>
                <div class="value">${formSpecialite || '—'}</div>
              </div>
            </div>
            <div class="row" style="margin-top:12px">
              <div class="col">
                <div class="label">Hôpital / Cabinet</div>
                <div class="value">${formHopital || '—'}</div>
              </div>
              <div class="col">
                <div class="label">Date consultation (originale)</div>
                <div class="value">${dateText}</div>
              </div>
            </div>
          </div>

          <div class="footer">
            Document généré automatiquement — ${now}
          </div>
        </body>
      </html>
    `;
  };

  const handlePreviewPdf = async () => {
    try {
      const html = generateConsultationHtml();
      // Tentative génération PDF locale (si expo-print existe)
      let uriToOpen: string | null = null;
      try {
        // @ts-ignore - dynamic import
        const Print = await import('expo-print');
        if (Print?.printToFileAsync) {
          const { uri } = await Print.printToFileAsync({ html });
          uriToOpen = uri;
        } else if (Print?.printAsync) {
          // Sur certaines plateformes, printAsync ouvre l'aperçu directement
          await Print.printAsync({ html });
          return;
        }
      } catch {
        // Fallback: data URL (peut ne pas marcher sur certains devices)
        const dataUrl = `data:text/html;charset=utf-8,${encodeURIComponent(html)}`;
        await WebBrowser.openBrowserAsync(dataUrl);
        return;
      }

      if (uriToOpen) {
        try {
          // @ts-ignore - dynamic import
          const Sharing = await import('expo-sharing');
          const available = await Sharing.isAvailableAsync();
          if (available) {
            await Sharing.shareAsync(uriToOpen);
          } else {
            await WebBrowser.openBrowserAsync(uriToOpen);
          }
        } catch {
          await WebBrowser.openBrowserAsync(uriToOpen);
        }
      }
    } catch (e) {
      // ignore silent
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
            <Text style={styles.headerSubtitle}>CONSULTATIONS</Text>
          </View>
        </View>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {loading && (
          <View style={[styles.card, { alignItems: 'center' }]}>
            <Text style={{ color: '#6b7280' }}>Chargement...</Text>
          </View>
        )}
        {!!error && !loading && (
          <View style={[styles.card, { alignItems: 'center' }]}>
            <Text style={{ color: '#b91c1c' }}>{error}</Text>
          </View>
        )}

        {/* Liste */}
        <View style={styles.card}>
          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>Historique des consultations</Text>
            <TouchableOpacity style={styles.refreshBtn} onPress={handleRefresh}>
              <Ionicons name="refresh" size={18} color="#ffffff" />
              <Text style={styles.refreshText}>Actualiser</Text>
            </TouchableOpacity>
          </View>

          {consultations.length === 0 ? (
            <Text style={{ color: '#6b7280', textAlign: 'center', marginTop: 20 }}>Aucune consultation</Text>
          ) : (
            <View>
              {consultations.map((c) => (
                <View key={c.id} style={styles.consultItem}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.consultTitle}>
                      {new Date(c.date_consultation).toLocaleDateString('fr-FR')} · {c.specialite || 'Consultation'}
                    </Text>
                    <Text style={styles.consultSub}>
                      {c.medecin || '—'} {c.hopital ? `· ${c.hopital}` : ''}
                    </Text>
                    {!!c.motif && <Text style={styles.consultMotif}>Motif: {c.motif}</Text>}
                  </View>
                  <TouchableOpacity style={styles.previewBtn} onPress={() => openPreview(c)}>
                    <Ionicons name="eye" size={16} color="#ffffff" />
                    <Text style={styles.previewText}>Aperçu</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Modal Aperçu + Sauvegarde */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={previewOpen}
        onRequestClose={() => setPreviewOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Aperçu consultation</Text>
            </View>
            <View style={styles.modalBody}>
              <Text style={styles.inputLabel}>Motif</Text>
              <TextInput
                style={styles.input}
                value={formMotif}
                onChangeText={setFormMotif}
                placeholder="Motif"
                placeholderTextColor="#9ca3af"
              />

              <Text style={styles.inputLabel}>Spécialité</Text>
              <TextInput
                style={styles.input}
                value={formSpecialite}
                onChangeText={setFormSpecialite}
                placeholder="Spécialité"
                placeholderTextColor="#9ca3af"
              />

              <Text style={styles.inputLabel}>Hôpital / Cabinet</Text>
              <TextInput
                style={styles.input}
                value={formHopital}
                onChangeText={setFormHopital}
                placeholder="Hôpital / Cabinet"
                placeholderTextColor="#9ca3af"
              />

              <Text style={styles.inputLabel}>Date & heure (définies automatiquement)</Text>
              <View style={[styles.input, { justifyContent: 'center' }]}>
                <Text style={{ color: '#1f2937', fontSize: 14 }}>{displayNow}</Text>
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalCancel]}
                  onPress={() => setPreviewOpen(false)}
                  disabled={saving}
                >
                  <Text style={styles.modalCancelText}>Fermer</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalPdf]}
                  onPress={handlePreviewPdf}
                  disabled={saving}
                >
                  <Text style={styles.modalPdfText}>Aperçu PDF / Télécharger</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalConfirm, !canSave && { opacity: 0.6 } as any]}
                  onPress={handleSaveFromPreview}
                  disabled={!canSave || saving}
                >
                  <Text style={styles.modalConfirmText}>
                    {saving ? 'Sauvegarde...' : 'Sauvegarder'}
                  </Text>
                </TouchableOpacity>
              </View>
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
  card: {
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
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  refreshBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#10b981',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  refreshText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 12,
    marginLeft: 6,
  },
  consultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  consultTitle: {
    fontSize: 14,
    color: '#1f2937',
    fontWeight: '600',
  },
  consultSub: {
    fontSize: 13,
    color: '#6b7280',
  },
  consultMotif: {
    fontSize: 13,
    color: '#374151',
    marginTop: 2,
  },
  previewBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#2c5282',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginLeft: 12,
  },
  previewText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 12,
    marginLeft: 6,
  },
  // Modal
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
  modalPdf: {
    backgroundColor: '#2563eb',
  },
  modalPdfText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
});


