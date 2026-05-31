import React, { useState } from 'react';
import {
  View, Text, Modal, ScrollView, TextInput,
  TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SPECIALTY_FORMS, SPECIALTY_LIST } from '../constants/specialtyForms';

// ─── Types ───────────────────────────────────────────────────────────────────
export type ConsultationFormData = {
  motif: string;
  specialite: string;
  hopital: string;
  dateConsultation: string;
  diagnostic: string;
  traitement: string;
  notes: string;
  donneesSpecifiques: Record<string, string | boolean>;
};

type Props = {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: ConsultationFormData) => Promise<void>;
  isLoading: boolean;
};

// ─── Composant sélecteur de chips ────────────────────────────────────────────
function ChipField({
  options, value, onChange, multi = false,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
  multi?: boolean;
}) {
  return (
    <View style={s.chipsRow}>
      {options.map((opt) => {
        const selected = multi
          ? value.split(',').map(x => x.trim()).includes(opt)
          : value === opt;
        return (
          <TouchableOpacity
            key={opt}
            style={[s.chip, selected && s.chipSelected]}
            onPress={() => {
              if (multi) {
                const parts = value ? value.split(',').map(x => x.trim()).filter(Boolean) : [];
                const idx = parts.indexOf(opt);
                if (idx >= 0) parts.splice(idx, 1);
                else parts.push(opt);
                onChange(parts.join(', '));
              } else {
                onChange(selected ? '' : opt);
              }
            }}
          >
            <Text style={[s.chipText, selected && s.chipTextSelected]}>{opt}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// ─── Composant toggle boolean ─────────────────────────────────────────────────
function BoolField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const isYes = value === 'Oui';
  return (
    <View style={s.boolRow}>
      {['Oui', 'Non'].map((opt) => (
        <TouchableOpacity
          key={opt}
          style={[s.boolBtn, value === opt && (opt === 'Oui' ? s.boolYes : s.boolNo)]}
          onPress={() => onChange(opt)}
        >
          <Text style={[s.boolText, value === opt && s.boolTextActive]}>{opt}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

// ─── Composant principal ─────────────────────────────────────────────────────
export default function SpecialtyConsultationModal({ visible, onClose, onSubmit, isLoading }: Props) {
  const now = new Date().toISOString().slice(0, 16);

  // Champs communs
  const [motif,        setMotif]        = useState('');
  const [specialite,   setSpecialite]   = useState('');
  const [hopital,      setHopital]      = useState('');
  const [dateConsult,  setDateConsult]  = useState(now);
  const [diagnostic,   setDiagnostic]   = useState('');
  const [traitement,   setTraitement]   = useState('');
  const [notes,        setNotes]        = useState('');

  // Données spécifiques à la spécialité
  const [specData, setSpecData] = useState<Record<string, string>>({});

  // Étape du formulaire : 0 = spécialité, 1 = champs spécialité, 2 = diagnostic
  const [step, setStep] = useState(0);

  const specForm = specialite ? SPECIALTY_FORMS[specialite] : null;

  const setField = (key: string, val: string) =>
    setSpecData(prev => ({ ...prev, [key]: val }));

  const reset = () => {
    setMotif(''); setSpecialite(''); setHopital('');
    setDateConsult(now); setDiagnostic(''); setTraitement(''); setNotes('');
    setSpecData({}); setStep(0);
  };

  const handleClose = () => { reset(); onClose(); };

  const handleSubmit = async () => {
    await onSubmit({
      motif, specialite, hopital,
      dateConsultation: dateConsult,
      diagnostic, traitement, notes,
      donneesSpecifiques: specData,
    });
    reset();
  };

  // Groupe les champs par section
  const groupedFields = specForm
    ? specForm.fields.reduce<{ section: string; fields: typeof specForm.fields }[]>((acc, field) => {
        const sec = field.section ?? '';
        const group = acc.find(g => g.section === sec);
        if (group) group.fields.push(field);
        else acc.push({ section: sec, fields: [field] });
        return acc;
      }, [])
    : [];

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={handleClose}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={s.overlay}>
          <View style={s.card}>

            {/* ── Header ── */}
            <View style={s.header}>
              <Text style={s.headerTitle}>
                {step === 0 ? 'Nouvelle consultation' :
                 step === 1 ? `${specForm?.label ?? specialite}` :
                 'Diagnostic & Traitement'}
              </Text>
              <TouchableOpacity onPress={handleClose}>
                <Ionicons name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>

            {/* ── Indicateur d'étapes ── */}
            <View style={s.steps}>
              {['Spécialité', 'Clinique', 'Diagnostic'].map((label, i) => (
                <View key={i} style={s.stepItem}>
                  <View style={[s.stepDot, step >= i && s.stepDotActive]}>
                    <Text style={[s.stepNum, step >= i && s.stepNumActive]}>{i + 1}</Text>
                  </View>
                  <Text style={[s.stepLabel, step >= i && s.stepLabelActive]}>{label}</Text>
                </View>
              ))}
            </View>

            <ScrollView style={s.body} keyboardShouldPersistTaps="handled">

              {/* ════════════ ÉTAPE 0 : Spécialité + infos de base ════════════ */}
              {step === 0 && (
                <>
                  <Text style={s.label}>Spécialité *</Text>
                  <View style={s.chipsRow}>
                    {SPECIALTY_LIST.map((sp) => {
                      const f = SPECIALTY_FORMS[sp];
                      return (
                        <TouchableOpacity
                          key={sp}
                          style={[s.specialtyChip, specialite === sp && { backgroundColor: f.color }]}
                          onPress={() => setSpecialite(sp)}
                        >
                          <Ionicons
                            name={f.icon as any}
                            size={14}
                            color={specialite === sp ? '#fff' : f.color}
                          />
                          <Text style={[s.specialtyChipText, specialite === sp && s.specialtyChipTextSelected]}>
                            {sp}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  <Text style={s.label}>Motif principal *</Text>
                  <TextInput
                    style={s.input}
                    placeholder="Ex: Fièvre depuis 3 jours, douleur..."
                    value={motif}
                    onChangeText={setMotif}
                    placeholderTextColor="#9ca3af"
                  />

                  <Text style={s.label}>Hôpital / Cabinet</Text>
                  <TextInput
                    style={s.input}
                    placeholder="Ex: CHU Cocody"
                    value={hopital}
                    onChangeText={setHopital}
                    placeholderTextColor="#9ca3af"
                  />

                  <Text style={s.label}>Date & heure</Text>
                  <TextInput
                    style={s.input}
                    value={dateConsult}
                    onChangeText={setDateConsult}
                    placeholderTextColor="#9ca3af"
                  />
                </>
              )}

              {/* ════════════ ÉTAPE 1 : Champs cliniques spécifiques ════════════ */}
              {step === 1 && specForm && (
                <>
                  {groupedFields.map(({ section, fields }) => (
                    <View key={section}>
                      {section ? <Text style={s.sectionTitle}>{section}</Text> : null}
                      {fields.map((field) => (
                        <View key={field.key} style={s.fieldWrap}>
                          <Text style={s.label}>
                            {field.label}
                            {field.required ? ' *' : ''}
                            {field.unit ? <Text style={s.unit}> ({field.unit})</Text> : null}
                          </Text>

                          {field.type === 'chips' && (
                            <ChipField
                              options={field.options ?? []}
                              value={specData[field.key] ?? ''}
                              onChange={(v) => setField(field.key, v)}
                            />
                          )}

                          {field.type === 'boolean' && (
                            <BoolField
                              value={specData[field.key] ?? ''}
                              onChange={(v) => setField(field.key, v)}
                            />
                          )}

                          {(field.type === 'text' || field.type === 'number' || field.type === 'date') && (
                            <TextInput
                              style={s.input}
                              value={specData[field.key] ?? ''}
                              onChangeText={(v) => setField(field.key, v)}
                              placeholder={field.placeholder ?? ''}
                              placeholderTextColor="#9ca3af"
                              keyboardType={field.type === 'number' ? 'decimal-pad' : 'default'}
                            />
                          )}
                        </View>
                      ))}
                    </View>
                  ))}
                </>
              )}

              {/* ════════════ ÉTAPE 2 : Diagnostic + Traitement ════════════ */}
              {step === 2 && (
                <>
                  <Text style={s.label}>Diagnostic *</Text>
                  <TextInput
                    style={[s.input, s.inputTall]}
                    placeholder="Ex: Paludisme simple (TDR+), Hypertension grade II..."
                    value={diagnostic}
                    onChangeText={setDiagnostic}
                    placeholderTextColor="#9ca3af"
                    multiline
                  />

                  <Text style={s.label}>Traitement prescrit</Text>
                  <TextInput
                    style={[s.input, s.inputTall]}
                    placeholder="Ex: Coartem 6cp/j × 3j, Paracétamol 1g × 3/j..."
                    value={traitement}
                    onChangeText={setTraitement}
                    placeholderTextColor="#9ca3af"
                    multiline
                  />

                  <Text style={s.label}>Notes / Observations</Text>
                  <TextInput
                    style={[s.input, { height: 70 }]}
                    placeholder="Revoir dans 48h si pas d'amélioration..."
                    value={notes}
                    onChangeText={setNotes}
                    placeholderTextColor="#9ca3af"
                    multiline
                  />
                </>
              )}

            </ScrollView>

            {/* ── Navigation boutons ── */}
            <View style={s.actions}>
              {step > 0 && (
                <TouchableOpacity style={s.btnBack} onPress={() => setStep(s => s - 1)}>
                  <Ionicons name="arrow-back" size={16} color="#374151" />
                  <Text style={s.btnBackText}>Retour</Text>
                </TouchableOpacity>
              )}
              {step < 2 ? (
                <TouchableOpacity
                  style={[s.btnNext, !specialite && step === 0 && s.btnDisabled]}
                  disabled={!specialite && step === 0}
                  onPress={() => setStep(s => s + 1)}
                >
                  <Text style={s.btnNextText}>Suivant</Text>
                  <Ionicons name="arrow-forward" size={16} color="#fff" />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[s.btnNext, isLoading && s.btnDisabled]}
                  disabled={isLoading}
                  onPress={handleSubmit}
                >
                  <Ionicons name="checkmark" size={16} color="#fff" />
                  <Text style={s.btnNextText}>{isLoading ? 'Enregistrement...' : 'Enregistrer'}</Text>
                </TouchableOpacity>
              )}
            </View>

          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay:  { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  card:     { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '92%' },

  header:   { backgroundColor: '#2c5282', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  headerTitle: { fontSize: 16, fontWeight: '700', color: '#fff' },

  steps:    { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 12, backgroundColor: '#f8fafc', gap: 24 },
  stepItem: { alignItems: 'center', gap: 4 },
  stepDot:  { width: 28, height: 28, borderRadius: 14, backgroundColor: '#e5e7eb', justifyContent: 'center', alignItems: 'center' },
  stepDotActive: { backgroundColor: '#2c5282' },
  stepNum:  { fontSize: 13, fontWeight: '700', color: '#9ca3af' },
  stepNumActive: { color: '#fff' },
  stepLabel: { fontSize: 11, color: '#9ca3af' },
  stepLabelActive: { color: '#2c5282', fontWeight: '600' },

  body:     { padding: 16, maxHeight: 460 },

  sectionTitle: { fontSize: 13, fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 16, marginBottom: 8, borderBottomWidth: 1, borderBottomColor: '#f3f4f6', paddingBottom: 4 },
  fieldWrap:  { marginBottom: 14 },
  label:    { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 6 },
  unit:     { fontSize: 12, color: '#9ca3af', fontWeight: '400' },
  input:    { backgroundColor: '#f9fafb', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 10, padding: 12, fontSize: 14, color: '#1f2937' },
  inputTall: { height: 90, textAlignVertical: 'top' },

  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip:     { borderRadius: 20, borderWidth: 1.5, borderColor: '#d1d5db', paddingHorizontal: 12, paddingVertical: 6 },
  chipSelected: { backgroundColor: '#2c5282', borderColor: '#2c5282' },
  chipText: { fontSize: 13, color: '#4b5563' },
  chipTextSelected: { color: '#fff', fontWeight: '600' },

  specialtyChip: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 20, borderWidth: 1.5, borderColor: '#e5e7eb', paddingHorizontal: 10, paddingVertical: 7, marginBottom: 4 },
  specialtyChipText: { fontSize: 13, color: '#374151' },
  specialtyChipTextSelected: { color: '#fff', fontWeight: '600' },

  boolRow:   { flexDirection: 'row', gap: 10 },
  boolBtn:   { flex: 1, borderRadius: 10, borderWidth: 1.5, borderColor: '#e5e7eb', paddingVertical: 10, alignItems: 'center' },
  boolYes:   { backgroundColor: '#10b981', borderColor: '#10b981' },
  boolNo:    { backgroundColor: '#ef4444', borderColor: '#ef4444' },
  boolText:  { fontSize: 14, color: '#6b7280', fontWeight: '600' },
  boolTextActive: { color: '#fff' },

  actions:   { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, padding: 16, borderTopWidth: 1, borderTopColor: '#f3f4f6' },
  btnBack:   { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 10, backgroundColor: '#f3f4f6' },
  btnBackText: { fontSize: 14, fontWeight: '600', color: '#374151' },
  btnNext:   { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10, backgroundColor: '#2c5282', flex: 1, justifyContent: 'center' },
  btnNextText: { fontSize: 14, fontWeight: '700', color: '#fff' },
  btnDisabled: { opacity: 0.5 },
});
