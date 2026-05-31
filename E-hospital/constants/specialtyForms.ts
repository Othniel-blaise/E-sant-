// Définition des formulaires cliniques par spécialité médicale
// Chaque champ correspond à ce qu'un médecin renseigne réellement en consultation

export type FieldType = 'text' | 'number' | 'select' | 'chips' | 'boolean' | 'date';

export type FormField = {
  key: string;
  label: string;
  type: FieldType;
  options?: string[];
  unit?: string;
  placeholder?: string;
  required?: boolean;
  section?: string; // sous-titre de groupe
};

export type SpecialtyForm = {
  label: string;
  icon: string;
  color: string;
  fields: FormField[];
};

export const SPECIALTY_FORMS: Record<string, SpecialtyForm> = {

  // ─────────────────────────────────────────────────────────────────────────
  'Médecine générale': {
    label: 'Médecine générale',
    icon: 'medkit',
    color: '#17A2B8',
    fields: [
      { key: 'temperature', label: 'Température', type: 'number', unit: '°C', placeholder: '37.5', section: 'Constantes' },
      { key: 'ta_systolique', label: 'TA systolique', type: 'number', unit: 'mmHg', placeholder: '120' },
      { key: 'ta_diastolique', label: 'TA diastolique', type: 'number', unit: 'mmHg', placeholder: '80' },
      { key: 'pouls', label: 'Pouls', type: 'number', unit: 'bpm', placeholder: '72' },
      { key: 'spo2', label: 'SpO₂', type: 'number', unit: '%', placeholder: '98' },
      { key: 'fievre', label: 'Fièvre', type: 'boolean', section: 'Signes généraux' },
      { key: 'asthenie', label: 'Asthénie (fatigue)', type: 'boolean' },
      { key: 'amaigrissement', label: 'Amaigrissement', type: 'boolean' },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  'Dentisterie': {
    label: 'Dentisterie',
    icon: 'happy',
    color: '#3B82F6',
    fields: [
      { key: 'dents', label: 'Dent(s) concernée(s)', type: 'text', placeholder: 'Ex: 36, 46, 11', section: 'Examen' },
      {
        key: 'acte', label: 'Acte réalisé', type: 'chips',
        options: ['Consultation', 'Détartrage', 'Carie', 'Dévitalisation', 'Extraction', 'Couronne', 'Bridge', 'Prothèse', 'Blanchiment', 'Radiographie', 'Autre'],
        required: true,
      },
      {
        key: 'anesthesie', label: 'Anesthésie', type: 'chips',
        options: ['Sans', 'Locale', 'Loco-régionale', 'Topique'],
      },
      {
        key: 'radiographie', label: 'Radiographie', type: 'chips',
        options: ['Non faite', 'Rétroalvéolaire', 'Panoramique'],
      },
      { key: 'prochaine_seance', label: 'Prochaine séance nécessaire', type: 'boolean', section: 'Suivi' },
      { key: 'prochaine_date', label: 'Date prévue', type: 'date', placeholder: 'JJ/MM/AAAA' },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  'Gynécologie': {
    label: 'Gynécologie – Obstétrique',
    icon: 'female',
    color: '#EC4899',
    fields: [
      { key: 'ddr', label: 'DDR (Dernières Règles)', type: 'date', placeholder: 'JJ/MM/AAAA', section: 'Anamnèse', required: true },
      { key: 'gestite', label: 'Gestité (G)', type: 'number', placeholder: 'Nb grossesses totales' },
      { key: 'parite', label: 'Parité (P)', type: 'number', placeholder: 'Nb accouchements' },
      { key: 'sa', label: 'SA (si enceinte)', type: 'number', unit: 'semaines', placeholder: 'Ex: 28' },
      {
        key: 'contraception', label: 'Contraception actuelle', type: 'chips',
        options: ['Aucune', 'Pilule', 'DIU', 'Implant', 'Préservatif', 'Patch', 'Anneau', 'Stérilisation'],
      },
      {
        key: 'motif_gyn', label: 'Type de consultation', type: 'chips',
        options: ['Bilan annuel', 'Suivi grossesse', 'Contraception', 'Urgence', 'Colposcopie', 'Ménopause', 'Infertilité', 'Autre'],
        section: 'Consultation',
        required: true,
      },
      {
        key: 'frottis', label: 'Dernier frottis', type: 'chips',
        options: ['Non fait', 'Normal', 'Anormal', 'En attente'],
      },
      {
        key: 'echographie', label: 'Échographie', type: 'chips',
        options: ['Non faite', 'Normale', 'Anormale', 'En attente'],
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  'Pédiatrie': {
    label: 'Pédiatrie',
    icon: 'people',
    color: '#F59E0B',
    fields: [
      { key: 'poids_kg', label: 'Poids', type: 'number', unit: 'kg', placeholder: 'Ex: 15.5', section: 'Croissance' },
      { key: 'taille_cm', label: 'Taille', type: 'number', unit: 'cm', placeholder: 'Ex: 95' },
      { key: 'pc_cm', label: 'Périmètre crânien (< 2 ans)', type: 'number', unit: 'cm', placeholder: 'Ex: 48' },
      {
        key: 'courbe', label: 'Courbe de croissance', type: 'chips',
        options: ['Normale (3e-97e)', 'Bas (< 3e)', 'Élevé (> 97e)', 'Macrocéphalie', 'Microcéphalie'],
      },
      {
        key: 'developpement', label: 'Développement psychomoteur', type: 'chips',
        options: ['Normal', 'Retard léger', 'Retard modéré', 'Retard important'],
        section: 'Développement',
      },
      {
        key: 'alimentation', label: 'Alimentation', type: 'chips',
        options: ['Allaitement maternel', 'Lait artificiel', 'Mixte', 'Diversifié', 'Alimentation normale'],
      },
      {
        key: 'vaccins', label: 'Vaccinations à jour', type: 'chips',
        options: ['Oui', 'Partiel', 'Non', 'À vérifier'],
        section: 'Vaccins',
      },
      {
        key: 'motif_peds', label: 'Motif principal', type: 'chips',
        options: ['Fièvre', 'Toux/Rhume', 'Gastro-entérite', 'Suivi', 'Vaccination', 'Urgence', 'Autre'],
        required: true,
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  'Cardiologie': {
    label: 'Cardiologie',
    icon: 'heart',
    color: '#EF4444',
    fields: [
      { key: 'ta_syst', label: 'TA systolique', type: 'number', unit: 'mmHg', placeholder: '130', section: 'Constantes', required: true },
      { key: 'ta_diast', label: 'TA diastolique', type: 'number', unit: 'mmHg', placeholder: '85', required: true },
      { key: 'fc_bpm', label: 'Fréquence cardiaque', type: 'number', unit: 'bpm', placeholder: '72', required: true },
      { key: 'spo2_card', label: 'SpO₂', type: 'number', unit: '%', placeholder: '97' },
      { key: 'douleur_thoracique', label: 'Douleur thoracique', type: 'boolean', section: 'Symptômes' },
      {
        key: 'dyspnee_nyha', label: 'Dyspnée (NYHA)', type: 'chips',
        options: ['Absente', 'NYHA I – effort intense', 'NYHA II – effort modéré', 'NYHA III – effort minimal', 'NYHA IV – repos'],
      },
      { key: 'palpitations', label: 'Palpitations', type: 'boolean' },
      { key: 'syncope', label: 'Syncope / Lipothymie', type: 'boolean' },
      { key: 'oedemes', label: 'Œdèmes des membres inférieurs', type: 'boolean' },
      {
        key: 'facteurs_risque', label: 'Facteurs de risque', type: 'chips',
        options: ['HTA', 'Diabète', 'Hypercholestérolémie', 'Tabagisme', 'Obésité', 'ATCD familiaux', 'Sédentarité'],
        section: 'Facteurs de risque',
      },
      {
        key: 'ecg', label: 'ECG', type: 'chips',
        options: ['Non fait', 'Normal', 'Anormal – arythmie', 'Anormal – ischémie', 'Anormal – autre'],
        section: 'Examens',
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  'Pneumologie': {
    label: 'Pneumologie',
    icon: 'cloud',
    color: '#6366F1',
    fields: [
      { key: 'fr_resp', label: 'Fréquence respiratoire', type: 'number', unit: '/min', placeholder: '16', section: 'Constantes', required: true },
      { key: 'spo2_pneu', label: 'SpO₂', type: 'number', unit: '%', placeholder: '96', required: true },
      { key: 'peak_flow', label: 'Peak flow', type: 'number', unit: 'L/min', placeholder: '400' },
      {
        key: 'tabagisme', label: 'Tabagisme', type: 'chips',
        options: ['Non-fumeur', 'Ancien fumeur', 'Fumeur actif', 'Tabac passif'],
        section: 'Anamnèse',
      },
      { key: 'paquets_annees', label: 'Paquets-années', type: 'number', placeholder: 'Ex: 20', unit: 'PA' },
      {
        key: 'dyspnee_pneu', label: 'Dyspnée', type: 'chips',
        options: ['Absente', 'Effort intense', 'Effort modéré', 'Effort minimal', 'Repos'],
        section: 'Symptômes',
      },
      {
        key: 'toux', label: 'Toux', type: 'chips',
        options: ['Absente', 'Sèche', 'Grasse', 'Chronique (> 3 semaines)'],
      },
      {
        key: 'expectorations', label: 'Expectorations', type: 'chips',
        options: ['Absentes', 'Muqueuses', 'Purulentes', 'Hémoptoïques'],
      },
      { key: 'sibilances', label: 'Sibilances (sifflements)', type: 'boolean' },
      {
        key: 'spirometrie', label: 'Spirométrie', type: 'chips',
        options: ['Non faite', 'Normale', 'Syndrome obstructif', 'Syndrome restrictif', 'Mixte'],
        section: 'Examens',
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  'Gastro-entérologie': {
    label: 'Gastro-entérologie',
    icon: 'body',
    color: '#10B981',
    fields: [
      {
        key: 'douleur_intensite', label: 'Douleur abdominale', type: 'chips',
        options: ['Absente', 'Légère (EVA 1-3)', 'Modérée (EVA 4-6)', 'Sévère (EVA 7-10)'],
        section: 'Symptômes', required: true,
      },
      {
        key: 'douleur_localisation', label: 'Localisation', type: 'chips',
        options: ['Épigastre', 'Hypochondre droit', 'Hypochondre gauche', 'FID', 'FIG', 'Péri-ombilical', 'Diffuse', 'Aucune'],
      },
      {
        key: 'transit', label: 'Transit intestinal', type: 'chips',
        options: ['Normal', 'Diarrhée aiguë', 'Diarrhée chronique', 'Constipation', 'Alternance D/C'],
        required: true,
      },
      { key: 'nausees', label: 'Nausées', type: 'boolean' },
      { key: 'vomissements', label: 'Vomissements', type: 'boolean' },
      {
        key: 'sang', label: 'Sang', type: 'chips',
        options: ['Absent', 'Rectorragies (sang rouge)', 'Méléna (sang noir)', 'Hématémèse (vomit sang)'],
      },
      { key: 'poids_perdu', label: 'Amaigrissement récent', type: 'number', unit: 'kg', placeholder: 'Ex: 5' },
      { key: 'ictere', label: 'Ictère (jaunisse)', type: 'boolean' },
      {
        key: 'endoscopie', label: 'Endoscopie', type: 'chips',
        options: ['Non faite', 'Normale', 'Gastrite', 'Ulcère', 'Polype', 'Tumeur', 'Œsophagite', 'Colopathie'],
        section: 'Examens',
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  'Dermatologie': {
    label: 'Dermatologie',
    icon: 'color-palette',
    color: '#F97316',
    fields: [
      {
        key: 'type_lesion', label: 'Type de lésion', type: 'chips',
        options: ['Macule', 'Papule', 'Plaque', 'Vésicule', 'Pustule', 'Nodule', 'Ulcère', 'Kératose', 'Squame', 'Érythème', 'Purpura'],
        section: 'Lésion', required: true,
      },
      {
        key: 'localisation_derm', label: 'Localisation', type: 'chips',
        options: ['Visage', 'Cuir chevelu', 'Cou', 'Tronc', 'Membres supérieurs', 'Membres inférieurs', 'Mains', 'Pieds', 'Muqueuses', 'Généralisé'],
        required: true,
      },
      {
        key: 'extension', label: 'Extension', type: 'chips',
        options: ['Localisée', 'Disséminée', 'Généralisée'],
      },
      {
        key: 'prurit', label: 'Prurit (démangeaisons)', type: 'chips',
        options: ['Absent', 'Léger', 'Modéré', 'Intense / Insomniaque'],
        section: 'Symptômes',
      },
      {
        key: 'evolution_derm', label: 'Évolution', type: 'chips',
        options: ['Aiguë (< 6 semaines)', 'Chronique (> 6 semaines)', 'Récidivante'],
      },
      { key: 'duree_jours', label: 'Durée depuis', type: 'number', unit: 'jours', placeholder: 'Ex: 14' },
      { key: 'atcd_allergie_derm', label: 'Allergie connue associée', type: 'boolean', section: 'Antécédents' },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  'Ophtalmologie': {
    label: 'Ophtalmologie',
    icon: 'eye',
    color: '#8B5CF6',
    fields: [
      { key: 'av_od_sc', label: 'AV OD sans correction', type: 'text', placeholder: 'Ex: 5/10', section: 'Acuité visuelle', required: true },
      { key: 'av_og_sc', label: 'AV OG sans correction', type: 'text', placeholder: 'Ex: 7/10', required: true },
      { key: 'av_od_ac', label: 'AV OD avec correction', type: 'text', placeholder: 'Ex: 10/10' },
      { key: 'av_og_ac', label: 'AV OG avec correction', type: 'text', placeholder: 'Ex: 10/10' },
      { key: 'to_od', label: 'Tension oculaire OD', type: 'number', unit: 'mmHg', placeholder: 'Ex: 14', section: 'Tension oculaire' },
      { key: 'to_og', label: 'Tension oculaire OG', type: 'number', unit: 'mmHg', placeholder: 'Ex: 15' },
      {
        key: 'fond_oeil', label: "Fond d'œil", type: 'chips',
        options: ["Non fait", 'Normal', 'Rétinopathie', 'Glaucome', 'DMLA', 'Autre anomalie'],
        section: 'Examens',
      },
      {
        key: 'correction', label: 'Correction portée', type: 'chips',
        options: ['Aucune', 'Lunettes', 'Lentilles', 'Chirurgie réfractive'],
      },
      {
        key: 'motif_ophtalmo', label: 'Motif', type: 'chips',
        options: ['Bilan visuel', 'Renouvellement lunettes', 'Urgence', 'Contrôle glaucome', 'Diabète', 'Autre'],
        required: true,
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  'Urologie': {
    label: 'Urologie',
    icon: 'water',
    color: '#0891B2',
    fields: [
      {
        key: 'symptomes_urinaires', label: 'Symptômes urinaires', type: 'chips',
        options: ['Dysurie', 'Pollakiurie', 'Nycturie', 'Urgences mictionnelles', 'Hématurie', 'Brûlures', 'Jet faible', 'Globe vésical'],
        section: 'Symptômes',
      },
      { key: 'douleur_lombaire', label: 'Douleur lombaire / Colique', type: 'boolean' },
      {
        key: 'cote_colique', label: 'Côté colique', type: 'chips',
        options: ['Aucun', 'Droit', 'Gauche', 'Bilatéral'],
      },
      { key: 'psa', label: 'PSA (hommes)', type: 'number', unit: 'ng/mL', placeholder: 'Ex: 3.2', section: 'Biologie' },
      {
        key: 'ecbu', label: 'ECBU', type: 'chips',
        options: ['Non fait', 'Normal', 'Infection urinaire', 'En attente'],
      },
      {
        key: 'score_ipss', label: 'Score IPSS (symptômes prostatiques)', type: 'chips',
        options: ['Non évalué', 'Léger (0-7)', 'Modéré (8-19)', 'Sévère (20-35)'],
        section: 'Évaluation',
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  'ORL': {
    label: 'ORL',
    icon: 'ear',
    color: '#14B8A6',
    fields: [
      {
        key: 'oreilles', label: 'Oreilles', type: 'chips',
        options: ['Aucun symptôme', 'Otite', 'Acouphènes', 'Surdité', 'Vertiges', 'Otorrhée'],
        section: 'Oreilles',
      },
      { key: 'hypoacousie', label: 'Hypoacousie (diminution audition)', type: 'boolean' },
      {
        key: 'nez_sinus', label: 'Nez / Sinus', type: 'chips',
        options: ['Aucun symptôme', 'Rhinite', 'Sinusite', 'Polypose nasale', 'Épistaxis', 'Obstruction'],
        section: 'Nez et Sinus',
      },
      {
        key: 'gorge', label: 'Gorge / Larynx', type: 'chips',
        options: ['Aucun symptôme', 'Angine', 'Amygdalite', 'Laryngite', 'Dysphonie (voix)', 'Dysphagie (avaler)', 'Corps étranger'],
        section: 'Gorge',
      },
      { key: 'adenopathies', label: 'Adénopathies cervicales', type: 'boolean', section: 'Clinique' },
      {
        key: 'audiogramme', label: 'Audiogramme', type: 'chips',
        options: ['Non fait', 'Normal', 'Surdité transmission', 'Surdité perception', 'Mixte'],
        section: 'Examens',
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  'Neurologie': {
    label: 'Neurologie',
    icon: 'git-network',
    color: '#7C3AED',
    fields: [
      { key: 'glasgow', label: 'Score Glasgow', type: 'number', placeholder: '3-15', unit: '/15', section: 'Conscience', required: true },
      {
        key: 'conscience', label: 'État de conscience', type: 'chips',
        options: ['Claire', 'Somnolente', 'Confus(e)', 'Obnubilé(e)', 'Coma'],
        required: true,
      },
      {
        key: 'cephalees', label: 'Céphalées', type: 'chips',
        options: ['Absentes', 'Migraine', 'Céphalées de tension', 'Cluster', 'Hypertensive', 'Post-traumatique'],
        section: 'Symptômes',
      },
      {
        key: 'deficit', label: 'Déficit neurologique', type: 'chips',
        options: ['Absent', 'Moteur (hémiplégie/parésie)', 'Sensitif', 'Visuel', 'Langage (aphasie)', 'Coordination (ataxie)', 'Facial'],
      },
      {
        key: 'convulsions', label: 'Convulsions', type: 'chips',
        options: ['Non', 'Oui – partielle', 'Oui – généralisée (grand mal)', 'Oui – absence (petit mal)'],
      },
      { key: 'troubles_sommeil', label: 'Troubles du sommeil', type: 'boolean' },
      {
        key: 'atcd_neuro', label: 'ATCD neurologiques', type: 'chips',
        options: ['Aucun', 'Épilepsie connue', 'AVC/AIT', 'Traumatisme crânien', 'SEP', 'Parkinson', 'Autre'],
        section: 'Antécédents',
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  'Orthopédie': {
    label: 'Orthopédie – Traumatologie',
    icon: 'fitness',
    color: '#B45309',
    fields: [
      {
        key: 'membre', label: 'Membre / Zone concerné(e)', type: 'chips',
        options: ['Épaule D', 'Épaule G', 'Coude D', 'Coude G', 'Poignet D', 'Poignet G', 'Main D', 'Main G',
                  'Hanche D', 'Hanche G', 'Genou D', 'Genou G', 'Cheville D', 'Cheville G', 'Pied D', 'Pied G',
                  'Rachis cervical', 'Rachis dorsal', 'Rachis lombaire', 'Bassin'],
        section: 'Localisation', required: true,
      },
      {
        key: 'type_trauma', label: 'Type de lésion', type: 'chips',
        options: ['Fracture', 'Entorse', 'Luxation', 'Contusion', 'Rupture ligamentaire', 'Rupture tendineuse', 'Arthrose', 'Compression discale'],
        section: 'Diagnostic', required: true,
      },
      {
        key: 'mecanisme', label: 'Mécanisme', type: 'chips',
        options: ['Traumatisme direct', 'Chute', 'Sport', 'AVP (accident route)', 'Dégénératif', 'Spontané'],
      },
      {
        key: 'radio_ortho', label: 'Radiographie', type: 'chips',
        options: ['Non faite', 'Normale', 'Fracture confirmée', 'Luxation', 'Arthrose', 'Ostéoporose'],
        section: 'Imagerie',
      },
      {
        key: 'traitement_ortho', label: 'Traitement immédiat', type: 'chips',
        options: ['Antalgiques', 'Immobilisation (plâtre/attelle)', 'Chirurgie programmée', 'Chirurgie urgente', 'Rééducation', 'Infiltration'],
        section: 'Prise en charge',
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  'Endocrinologie': {
    label: 'Endocrinologie – Diabétologie',
    icon: 'analytics',
    color: '#059669',
    fields: [
      { key: 'glycemie_jejun', label: 'Glycémie à jeun', type: 'number', unit: 'g/L', placeholder: 'Ex: 1.26', section: 'Bilan glucidique', required: true },
      { key: 'hba1c', label: 'HbA1c', type: 'number', unit: '%', placeholder: 'Ex: 7.5' },
      {
        key: 'type_diabete', label: 'Type de diabète', type: 'chips',
        options: ['Non diabétique', 'Pré-diabète', 'Diabète type 1', 'Diabète type 2', 'Diabète gestationnel', 'Secondaire'],
      },
      {
        key: 'traitement_diabete', label: 'Traitement diabète', type: 'chips',
        options: ['Régime seul', 'ADO (comprimés)', 'Insuline', 'ADO + Insuline', 'GLP-1'],
      },
      { key: 'tsh', label: 'TSH', type: 'number', unit: 'mUI/L', placeholder: 'Ex: 2.5', section: 'Thyroïde' },
      {
        key: 'thyroide', label: 'Pathologie thyroïdienne', type: 'chips',
        options: ['Aucune', 'Hypothyroïdie', 'Hyperthyroïdie', 'Goitre', 'Nodule thyroïdien', 'Thyroïdite'],
      },
      {
        key: 'complications_endo', label: 'Complications', type: 'chips',
        options: ['Aucune', 'Rétinopathie', 'Néphropathie', 'Neuropathie', 'Artérite', 'Pied diabétique'],
        section: 'Complications',
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  'Psychiatrie': {
    label: 'Psychiatrie – Psychologie',
    icon: 'brain',
    color: '#6D28D9',
    fields: [
      {
        key: 'motif_psy', label: 'Motif', type: 'chips',
        options: ['Dépression', 'Anxiété', 'Trouble bipolaire', 'Psychose', 'Stress/Burnout', 'PTSD', 'Trouble sommeil', 'Addiction', 'TOC', 'Trouble alimentaire', 'Autre'],
        section: 'Motif', required: true,
      },
      {
        key: 'humeur', label: 'Humeur', type: 'chips',
        options: ['Normale', 'Déprimée', 'Triste', 'Anxieuse', 'Irritable', 'Euphorique', 'Apathique'],
        section: 'Évaluation', required: true,
      },
      { key: 'phq9', label: 'Score PHQ-9 (dépression)', type: 'number', unit: '/27', placeholder: '0-27' },
      { key: 'gad7', label: 'Score GAD-7 (anxiété)', type: 'number', unit: '/21', placeholder: '0-21' },
      {
        key: 'risque_suicidaire', label: 'Risque suicidaire', type: 'chips',
        options: ['Non évalué', 'Absent', 'Faible', 'Modéré', 'Élevé – hospitalisation'],
      },
      {
        key: 'traitement_psy', label: 'Traitement actuel', type: 'chips',
        options: ['Aucun', 'Psychothérapie seule', 'Médicaments seuls', 'Psychothérapie + Médicaments', 'Hospitalisation'],
        section: 'Traitement',
      },
      {
        key: 'suivi', label: 'Type de suivi', type: 'chips',
        options: ['Consultation initiale', 'Suivi régulier', 'Urgence', 'Bilan', 'Certificat'],
      },
    ],
  },

};

// Liste des spécialités pour le sélecteur dans le modal
export const SPECIALTY_LIST = Object.keys(SPECIALTY_FORMS);

// Couleur du badge selon la gravité
export function getGraviteColor(gravite: string | null): string {
  switch (gravite) {
    case 'Critique': return '#7f1d1d';
    case 'Severe':   return '#b91c1c';
    case 'Moderee':  return '#d97706';
    default:         return '#6b7280';
  }
}
