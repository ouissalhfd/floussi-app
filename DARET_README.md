# 🎁 Installation & Intégration - Daret Feature

## 📦 Fichiers ajoutés

Voici les 5 nouveaux fichiers créés pour la fonctionnalité Daret :

### 1. **Context & État** 
```
src/context/DaretContext.js       (⭐ Cœur du système)
```
- Gestion de l'état global des Darets
- Sauvegarde dans AsyncStorage
- Toutes les opérations CRUD

### 2. **Écrans React Native**
```
src/screens/DaretListScreen.js     (📋 Liste + Création)
src/screens/DaretDetailScreen.js   (📊 Détails)
```

### 3. **Composants réutilisables**
```
src/components/DaretComponents.js  (🎨 UI Components)
```
- `DaretCard` - Affichage de chaque Daret
- `DaretMemberList` - Liste des membres
- `DaretRoundTimeline` - Historique
- `DaretStatsCard` - Statistiques

### 4. **Utilitaires & Helpers**
```
src/utils/daretHelpers.js          (🔧 Fonctions d'aide)
examples/daretExamples.js          (📚 Exemples)
```

### 5. **Documentation**
```
DARET_GUIDE.md                     (📖 Guide complet)
README.md                          (📝 Ce fichier)
```

---

## ✅ Étapes d'intégration

### Étape 1: Vérifier que tous les fichiers sont en place

```bash
# ✅ Ces fichiers doivent exister:
src/context/DaretContext.js
src/screens/DaretListScreen.js
src/screens/DaretDetailScreen.js
src/components/DaretComponents.js
src/utils/daretHelpers.js
examples/daretExamples.js
DARET_GUIDE.md
```

### Étape 2: Vérifier que App.js a été modifié

Le fichier `App.js` doit contenir :

```javascript
// ✅ Import du DaretProvider
import { DaretProvider } from './src/context/DaretContext';
import { DaretListScreen } from './src/screens/DaretListScreen';
import { CreateDaretScreen } from './src/screens/DaretListScreen';
import { DaretDetailScreen } from './src/screens/DaretDetailScreen';

// ✅ Dans le composant App()
export default function App() {
  return (
    <ThemeProvider>
      <BudgetProvider>
        <DaretProvider>  {/* ← DaretProvider englobant */}
          <NavigationContainer>
            <MainNavigation />
          </NavigationContainer>
        </DaretProvider>
      </BudgetProvider>
    </ThemeProvider>
  );
}

// ✅ Dans les Navigateurs (MainNavigation)
<Stack.Screen name="CreateDaret" component={CreateDaretScreen} ... />
<Stack.Screen name="DaretDetail" component={DaretDetailScreen} ... />

// ✅ Dans les onglets (AppTabs)
<Tab.Screen name="Daret" component={DaretListScreen} ... />
```

### Étape 3: Tester l'intégration

1. **Lancer l'app:**
   ```bash
   npm start
   # ou
   expo start
   ```

2. **Vérifier l'apparition de l'onglet "Darets"**
   - Aller vers l'onglet "Darets" en bas
   - Vous devriez voir une liste vide avec un bouton "+"

3. **Créer une Daret test:**
   - Cliquer sur "+"
   - Remplir les champs:
     - Nom: "Test Daret"
     - Montant: "200"
     - Ajouter 2-3 membres
   - Cliquer "Créer la Daret"

4. **Vérifier la sauvegarde:**
   - Refresh l'app
   - La Daret doit toujours être là

---

## 🎮 Utilisation rapide

### Pour créer une Daret via code:

```javascript
import { useDaret } from './src/context/DaretContext';

export function MyComponent() {
  const { createDaret } = useDaret();

  const handleCreate = async () => {
    const daret = await createDaret({
      name: "Ma Daret",
      monthlyAmount: 500,
      members: [
        { name: "Ahmed" },
        { name: "Fatima" },
      ]
    });
    console.log("Daret créée:", daret.id);
  };

  return <Button title="Créer" onPress={handleCreate} />;
}
```

### Pour accéder aux données:

```javascript
import { useDaret } from './src/context/DaretContext';

export function MyComponent() {
  const { darets, getDaretStats } = useDaret();

  // Toutes les darets
  console.log(darets);

  // Statistiques d'une Daret
  const stats = getDaretStats('daret_id');
  console.log(stats.totalContributed);  // Total versé
}
```

---

## 🏗️ Architecture expliquée

```
┌─────────────────────────────────────────────┐
│  App.js (App principale)                     │
│  └─ DaretProvider (État global)              │
│     ├─ AppTabs                               │
│     │  └─ DaretListScreen (📋 Onglet)        │
│     └─ Stacks (Modales)                      │
│        ├─ CreateDaretScreen (🆕 Création)    │
│        └─ DaretDetailScreen (📊 Détails)     │
│                                              │
│  Services:                                   │
│  ├─ DaretContext (useDaret hook)             │
│  ├─ DaretComponents (UI réutilisables)       │
│  └─ daretHelpers (Utilitaires)               │
└─────────────────────────────────────────────┘
```

---

## 🔍 Vérification de l'intégration

### Checklist:

- [ ] Fichier `App.js` modifié avec `DaretProvider`
- [ ] Tous les imports dans `App.js` présents
- [ ] Écrans navigables sans erreur
- [ ] Création d'une Daret fonctionne
- [ ] Données persistent après refresh
- [ ] Stats s'affichent correctement
- [ ] Historique des tours s'accumule

---

## 🐛 Problèmes courants et solutions

### Problème: "useDaret is not defined"

**Cause:** Le composant n'est pas dans le `DaretProvider`

**Solution:**
```javascript
// ❌ ERREUR
function MyComponent() {
  const { darets } = useDaret();  // ❌ Error!
}

// ✅ CORRECT
// S'assurer que le composant est utilisé dans:
//  App.js → DaretProvider → ...composant
```

### Problème: "Les données ne se sauvegardent pas"

**Cause:** L'utilisateur n'est pas authentifié

**Solution:**
```javascript
import { useBudget } from './src/context/BudgetContext';

function MyComponent() {
  const { user } = useBudget();
  if (!user) return <Text>Connectez-vous d'abord</Text>;
  
  const { darets } = useDaret();
  // Maintenant c'est safe
}
```

### Problème: "Navigation undefined"

**Cause:** Les screens ne sont pas dans les stacks

**Solution:** Vérifier que dans `App.js`:
- `CreateDaretScreen` est dans `Stack.Navigator`
- `DaretDetailScreen` est dans `Stack.Navigator`
- `DaretListScreen` est dans `Tab.Navigator`

### Problème: "Component not found"

**Cause:** Les imports sont incorrects

**Solution:** Vérifier les chemins:
```javascript
// ✅ CORRECT
import { DaretListScreen } from './src/screens/DaretListScreen';

// ❌ ERREUR (chemin faux)
import { DaretListScreen } from './DaretListScreen';
```

---

## 📱 Test sur différentes plateformes

### iOS:
```bash
npm start
# Puis taper 'i' pour iOS
```

### Android:
```bash
npm start
# Puis taper 'a' pour Android
```

### Web:
```bash
npm start
# Puis taper 'w' pour Web
```

---

## 🚀 Prochaines étapes

1. **Customizer les couleurs:**
   - Modifier `src/constants/theme.js`

2. **Ajouter des notifications:**
   - Utiliser `expo-notifications`
   - Planifier des rappels mensuels

3. **Exporter en PDF:**
   - Ajouter `react-native-pdf`
   - Utiliser `exportDaretToCSV()` helper

4. **Synchroniser avec Firebase:**
   - Sauvegarder sur Firestore
   - Permettre l'accès multi-device

5. **Ajouter des validations:**
   - Dupliquer les signatures de tour
   - Approvals par d'autres membres

---

## 📊 Structure des données finales

### AsyncStorage (Stockage local):

```
darets_${userId}: [
  {
    id: "daret_123",
    name: "Daret Famille",
    monthlyAmount: 500,
    members: [...],
    currentRoundIndex: 0,
    roundHistory: [...],
    createdAt: "2025-01-01T00:00:00Z",
    status: "active",
    nextDueDate: "2025-02-28T00:00:00Z"
  }
]
```

---

## 🎁 Fichiers bonus

### Dans `examples/daretExamples.js`:

10 exemples d'utilisation:
1. Créer une Daret
2. Lister et filtrer
3. Obtenir les détails
4. Enregistrer un paiement
5. Gérer les membres
6. Calculer les stats
7. Générer des rappels
8. Voir l'ordre de rotation
9. Pauser/Reprendre
10. Flux complet réaliste

### Utilisation:
```javascript
import { EXAMPLES } from './examples/daretExamples';

// Exécuter un exemple
await EXAMPLES['Créer une Daret']();
```

---

## 📖 Documentation complète

Consulter `DARET_GUIDE.md` pour:
- ✅ Guide d'utilisation détaillé
- ✅ API/Hooks complets
- ✅ Exemples de code avancés
- ✅ Troubleshooting complet
- ✅ Améliorations futures
- ✅ Format de stockage des données

---

## 🎯 Résumé

**Ce que vous avez maintenant:**
✅ Système complet de Daret (tontine marocaine)  
✅ Interface mobile fluide  
✅ Sauvegarde en local (AsyncStorage)  
✅ Stats et historique  
✅ Gestion des membres  
✅ Rotation automatique  
✅ Documentation complète  

**Prêt à utiliser:**
```bash
npm start
# Et allez à l'onglet "Darets"
```

---

## 📞 Support

**Pour des questions:**
1. Consulter `DARET_GUIDE.md` (section Troubleshooting)
2. Regarder les exemples dans `examples/daretExamples.js`
3. Vérifier la structure dans `src/context/DaretContext.js`

---

**Version:** 1.0.0  
**Date:** 26 Novembre 2025  
**Prêt pour la production:** ✅ Oui (v1 stable)  
