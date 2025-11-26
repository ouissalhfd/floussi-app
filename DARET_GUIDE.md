# 🏦 Guide Complet - Fonctionnalité Daret (Tontine Marocaine)

## 📋 Table des matières
1. [Vue d'ensemble](#vue-densemble)
2. [Architecture](#architecture)
3. [Guide d'utilisation](#guide-dutilisation)
4. [API/Hooks](#apihooks)
5. [Exemples de code](#exemples-de-code)
6. [Améliorations futures](#améliorations-futures)
7. [Troubleshooting](#troubleshooting)

---

## 🎯 Vue d'ensemble

### Qu'est-ce qu'une Daret ?

La **Daret** (تونتينة) est une pratique marocaine ancestrale d'épargne collective et solidaire :
- Un groupe de 2+ personnes (famille, amis, collègues)
- Chacun contribue un montant **fixe chaque mois**
- Chaque mois, **une seule personne reçoit la somme totale**
- Les tours **rotent** dans l'ordre jusqu'à ce que chacun ait reçu son tour

### Exemple concret
```
Daret "Famille Bennani"
- 5 membres × 500 DH/mois = 2.500 DH par mois à distribuer

Janvier  → Ahmed reçoit 2.500 DH (5 × 500)
Février  → Fatima reçoit 2.500 DH
Mars     → Hassan reçoit 2.500 DH
Avril    → Zainab reçoit 2.500 DH
Mai      → Karim reçoit 2.500 DH
Juin     → Cycle recommence, Ahmed reçoit 2.500 DH
```

---

## 🏗️ Architecture

### Structure des dossiers

```
src/
├── context/
│   ├── DaretContext.js          ⭐ Gestion d'état centralée
│   └── BudgetContext.js         (contexte existant)
├── screens/
│   ├── DaretListScreen.js       📋 Écran liste + création
│   └── DaretDetailScreen.js     📊 Détails et gestion
├── components/
│   ├── DaretComponents.js       🎨 Composants réutilisables
│   └── [autres composants]
└── utils/
    ├── daretHelpers.js          🔧 Fonctions utilitaires
    └── helpers.js               (existant)
```

### Flux de données

```
DaretProvider (Context)
    ↓
    ├→ DaretListScreen (liste des darets)
    │   ├→ DaretCard (affichage)
    │   └→ CreateDaretScreen (création)
    │
    └→ DaretDetailScreen (détails)
        ├→ DaretRoundTimeline (historique)
        ├→ DaretMemberList (membres)
        └→ DaretStatsCard (statistiques)
```

### Structure de données - Daret

```javascript
{
  id: "daret_1704067200000_abc123def",
  name: "Daret de la famille",
  monthlyAmount: 500,           // DH par personne
  
  // Membres
  members: [
    {
      id: "member_123",
      name: "Ahmed",
      joinedAt: "2025-01-01T00:00:00Z",
      status: "active"              // ou "inactive"
    },
    // ...
  ],
  
  // Rotation
  currentRoundIndex: 2,             // Index du bénéficiaire actuel
  totalCycles: 5,                   // Nombre de cycles (= members.length)
  
  // Historique
  roundHistory: [
    {
      roundNumber: 1,
      recipientId: "member_123",
      recipientName: "Ahmed",
      plannedDate: "2025-01-31T00:00:00Z",
      receivedDate: "2025-02-01T00:00:00Z",  // null si pas reçu
      totalAmount: 2500,                     // 500 × 5 membres
      contributions: [
        {
          memberId: "member_123",
          name: "Ahmed",
          amount: 500,
          paid: true
        },
        // ...
      ]
    },
    // ...
  ],
  
  // Métadonnées
  createdAt: "2025-01-01T00:00:00Z",
  status: "active",                 // "active", "paused", "completed"
  nextDueDate: "2025-02-28T00:00:00Z"
}
```

---

## 📱 Guide d'utilisation

### 1️⃣ Créer une nouvelle Daret

```
Onglet "Darets" → Bouton "+" → Formulaire
├─ Étape 1: Infos de base
│  ├─ Nom: "Daret Famille"
│  └─ Montant/mois: 500 DH
├─ Étape 2: Ajouter les membres
│  ├─ Nom du 1er membre
│  ├─ Nom du 2e membre
│  └─ ...ajouter jusqu'à 5-10 membres
└─ Créer → Daret créée avec succès
```

**Règles de validation:**
- Montant > 0
- Au minimum 2 membres
- Tous les membres doivent avoir un nom unique

### 2️⃣ Afficher toutes les Darets

```
Onglet "Darets" → Voir la liste
└─ Filtrer par statut: Toutes / Actives / Pausées
```

Chaque carte affiche:
- Nom et statut (🟢 Actif / ⏸️ Pausé)
- Montant mensuel et pot collectif
- Prochain bénéficiaire
- Nombre de tours complétés

### 3️⃣ Voir les détails d'une Daret

Cliquer sur une carte → Écran détails

**Sections:**
1. **Statut actuel** - Prochain paiement (en retard si dépassé)
2. **Résumé rapide** - Montant, tours, membres
3. **Bénéficiaire actuel** - Nom et bouton "Marquer comme reçu"
4. **Statistiques** - Montant total, tours complétés, contributions par membre
5. **Membres** - Liste avec montant mensuel
6. **Historique** - Timeline des tours précédents

### 4️⃣ Enregistrer un paiement reçu

```
Écran détails → Bouton "Marquer comme reçu"
└─ Confirmation → Tour complété → Passe au membre suivant
```

### 5️⃣ Ajouter/Retirer un membre

```
Écran détails → Bouton "+" (ajouter membre)
  ou
Cliquer sur un membre pour le retirer (long press)
```

### 6️⃣ Pauser/Reprendre une Daret

```
Écran détails → Bouton "Pauser" ou "Reprendre"
```

Une Daret pausée:
- N'apparaît que dans le filtre "Pausées"
- Les paiements sont bloqués
- Peut être reprise à tout moment

---

## 🔌 API/Hooks

### Hook principal: `useDaret()`

```javascript
import { useDaret } from '../context/DaretContext';

const {
  darets,                    // array - Toutes les darets
  loading,                   // bool - Chargement en cours
  createDaret,               // fn
  getDaretById,              // fn
  updateDaret,               // fn
  deleteDaret,               // fn
  addMemberToDaret,          // fn
  removeMemberFromDaret,     // fn
  completeDaretRound,        // fn
  recordContribution,        // fn
  getDaretStats,             // fn
  pauseDaret,                // fn
  resumeDaret,               // fn
} = useDaret();
```

### Fonctions disponibles

#### `createDaret(daretData)`
Crée une nouvelle Daret
```javascript
const newDaret = await createDaret({
  name: "Daret Famille",
  monthlyAmount: 500,
  members: [
    { name: "Ahmed" },
    { name: "Fatima" },
  ]
});
```

#### `getDaretById(daretId)`
Récupère une Daret par son ID
```javascript
const daret = getDaretById('daret_123');
```

#### `addMemberToDaret(daretId, member)`
Ajoute un membre
```javascript
await addMemberToDaret('daret_123', { name: "Hassan" });
```

#### `removeMemberFromDaret(daretId, memberId)`
Retire un membre
```javascript
await removeMemberFromDaret('daret_123', 'member_456');
```

#### `completeDaretRound(daretId)`
Enregistre un tour comme complété
```javascript
await completeDaretRound('daret_123');
// Passe automatiquement au membre suivant
```

#### `getDaretStats(daretId)`
Récupère les statistiques
```javascript
const stats = getDaretStats('daret_123');
console.log(stats.totalContributed);  // Total versé
console.log(stats.totalRoundsCompleted);  // Tours finis
console.log(stats.memberStats);        // Stats par membre
```

#### `pauseDaret(daretId)` / `resumeDaret(daretId)`
Pause ou reprend une Daret
```javascript
await pauseDaret('daret_123');
await resumeDaret('daret_123');
```

---

## 💻 Exemples de code

### Exemple 1: Créer et gérer une simple Daret

```javascript
import { useDaret } from '../context/DaretContext';
import { Alert } from 'react-native';

export function MyDaretExample() {
  const { createDaret, completeDaretRound, getDaretStats } = useDaret();

  const handleCreateDaret = async () => {
    const daret = await createDaret({
      name: "Épargne Groupe",
      monthlyAmount: 300,
      members: [
        { name: "Ali" },
        { name: "Nour" },
        { name: "Samir" },
      ]
    });
    Alert.alert("Succès!", `Daret créée: ${daret.name}`);
  };

  const handleCompleteRound = async (daretId) => {
    await completeDaretRound(daretId);
    const stats = getDaretStats(daretId);
    Alert.alert("Tour complété!", `Tours: ${stats.totalRoundsCompleted}`);
  };

  return (
    <View>
      <Button title="Créer" onPress={handleCreateDaret} />
    </View>
  );
}
```

### Exemple 2: Afficher les statistiques

```javascript
import { useDaret } from '../context/DaretContext';
import { formatCurrency } from '../utils/daretHelpers';

export function DaretStats({ daretId }) {
  const { getDaretStats } = useDaret();
  const stats = getDaretStats(daretId);

  return (
    <View>
      <Text>Total versé: {formatCurrency(stats.totalContributed)}</Text>
      <Text>Tours complétés: {stats.totalRoundsCompleted}</Text>
      
      {Object.entries(stats.memberStats).map(([id, member]) => (
        <View key={id}>
          <Text>{member.name}</Text>
          <Text>Versé: {formatCurrency(member.totalContributed)}</Text>
          <Text>Reçu: {member.timesReceived}x</Text>
        </View>
      ))}
    </View>
  );
}
```

### Exemple 3: Utiliser les helpers

```javascript
import {
  formatDateFR,
  calculateRoundTotal,
  generatePaymentReminders,
  getRotationOrder,
} from '../utils/daretHelpers';

// Formater une date
const date = formatDateFR(new Date());  // "1 février 2025"

// Calculer le total d'un tour
const total = calculateRoundTotal(500, 5);  // 2500

// Générer des rappels
const reminders = generatePaymentReminders(daret);
reminders.forEach(r => {
  console.log(`${r.name}: ${r.message}`);
});

// Obtenir l'ordre de rotation
const order = getRotationOrder(daret.members, daret.currentRoundIndex);
console.log(order);
// [
//   { round: 1, name: "Ahmed", ... },
//   { round: 2, name: "Fatima", ... },
//   { round: 3, name: "Hassan", ... },
// ]
```

---

## 🚀 Améliorations futures

### Phase 2: Notifications & Rappels
```javascript
// Rappel mensuel automatique
useEffect(() => {
  const interval = setInterval(() => {
    darets.forEach(daret => {
      if (daret.status === 'active' && isOverdue(daret.nextDueDate)) {
        sendNotification({
          title: `Rappel: ${daret.name}`,
          body: `${daret.members[daret.currentRoundIndex].name} doit recevoir ${daret.monthlyAmount * daret.members.length} DH`,
        });
      }
    });
  }, 1000 * 60 * 60); // Chaque heure
  
  return () => clearInterval(interval);
}, [darets]);
```

### Phase 3: Statistiques avancées
- 📊 Graphique d'évolution des contributions
- 🎯 Calcul du "solde" (reçu - versé)
- 📈 Projection annuelle
- 🏆 Comparaison entre membres

### Phase 4: Export & Partage
```javascript
// Exporter en PDF
const pdf = generateDaretPDF(daret);

// Exporter en CSV
const csv = exportDaretToCSV(daret);

// Partager via WhatsApp
shareViaBluetooth('Daret_' + daret.name + '.pdf');
```

### Phase 5: Synchronisation Cloud
```javascript
// Sauvegarder sur Firebase
await saveDaretToFirebase(daret);

// Accès multi-device
const syncedDarets = await loadFromFirebase();
```

### Phase 6: Approvals & Sécurité
- Validation des paiements par d'autres membres
- Signature numérique des transactions
- Historique d'audit complet
- Recettes/justificatifs

---

## 🐛 Troubleshooting

### Q1: Les données ne se sauvegardent pas
**Solution:** Vérifier que l'utilisateur est authentifié
```javascript
import { useBudget } from '../context/BudgetContext';

export function MyComponent() {
  const { user } = useBudget();
  
  if (!user) {
    return <Text>Veuillez vous connecter</Text>;
  }
  
  // Utiliser la Daret
}
```

### Q2: Une Daret disparaît après le refresh
**Solution:** Vérifier la clé de stockage AsyncStorage
```javascript
// Dans DaretContext.js - vérifier la ligne:
const stored = await AsyncStorage.getItem(`darets_${userId}`);
// L'ID utilisateur doit être cohérent
```

### Q3: Les statistiques ne se mettent pas à jour
**Solution:** Appeler `getDaretStats()` après chaque action
```javascript
const handleCompleteRound = async () => {
  await completeDaretRound(daretId);
  setStats(getDaretStats(daretId));  // Recalculer après
};
```

### Q4: Erreur "useDaret doit être utilisé dans un DaretProvider"
**Solution:** Vérifier que `<DaretProvider>` enveloppe les composants dans App.js
```javascript
// ✅ CORRECT
export default function App() {
  return (
    <DaretProvider>
      <MainComponent />
    </DaretProvider>
  );
}

// ❌ ERREUR
export default function App() {
  return (
    <MainComponent />  // DaretProvider manquant!
  );
}
```

---

## 🎨 Personnalisation

### Changer les couleurs
```javascript
// src/constants/theme.js
export const COLORS = {
  primary: '#006233',      // Vert marocain
  secondary: '#c1272d',    // Rouge marocain
  // Personnaliser ici
};
```

### Modifier le texte par défaut
```javascript
// src/screens/DaretListScreen.js - Ligne 50
<Text style={styles.emptyTitle}>Aucune Daret pour le moment</Text>
// Changer le texte ici
```

### Ajouter des champs personnalisés
```javascript
// Dans DaretContext.js, ajouter un champ:
const newDaret = {
  // ... champs existants
  description: daretData.description,  // ✅ nouveau champ
  imageUrl: daretData.imageUrl,        // ✅ nouveau champ
};
```

---

## 📊 Format des données sauvegardées

### AsyncStorage
```
Clé: `darets_${userId}`
Valeur: JSON array de toutes les darets
```

**Structure complète:**
```json
[
  {
    "id": "daret_1704067200000_abc123",
    "name": "Daret Famille",
    "monthlyAmount": 500,
    "members": [...],
    "roundHistory": [...],
    "createdAt": "2025-01-01T00:00:00Z",
    "status": "active",
    "nextDueDate": "2025-02-28T00:00:00Z"
  }
]
```

---

## 🔒 Sécurité & Bonnes pratiques

✅ **À faire:**
- ✅ Sauvegarder uniquement pour l'utilisateur authentifié
- ✅ Valider les données avant création
- ✅ Gérer les erreurs avec try/catch
- ✅ Montrer des confirmations avant les actions destructrices
- ✅ Utiliser AsyncStorage.multiGet/multiSet pour les opérations multiples

❌ **À éviter:**
- ❌ Stocker les données sans authentification
- ❌ Faire confiance aux données non validées
- ❌ Faire des appels API synchrones
- ❌ Sauvegarder des informations sensibles en clair
- ❌ Créer des contextes imbriqués sans limite

---

## 📞 Support

Pour toute question ou bug:
1. Vérifier le [Troubleshooting](#troubleshooting)
2. Consulter la [structure des données](#structure-de-données---daret)
3. Revoir les [exemples](#exemples-de-code)
4. Vérifier la console pour les erreurs

---

**Version:** 1.0.0  
**Dernière mise à jour:** 26 Novembre 2025  
**Langue:** Français (FR-MA)  
**Compatible:** React Native + Expo
