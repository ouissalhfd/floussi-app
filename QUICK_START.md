# ⚡ Quick Start - Daret en 5 minutes

## 🎯 Démarrer immédiatement

### 1. Vérifier l'installation (30 secondes)

```bash
# Vérifier que tous les fichiers existent:
ls src/context/DaretContext.js
ls src/screens/DaretListScreen.js
ls src/screens/DaretDetailScreen.js
ls src/components/DaretComponents.js
ls src/utils/daretHelpers.js
ls examples/daretExamples.js
```

**Si OK:** ✅ Continuer  
**Si erreur:** Vérifier que les fichiers ont été créés

### 2. Lancer l'app (1 minute)

```bash
npm start
# ou
expo start
```

Sur un téléphone ou émulateur:
- Scannez le QR code
- Attendez le chargement
- Vous devriez voir l'onglet "Darets" en bas

### 3. Créer une Daret test (2 minutes)

1. Cliquez sur l'onglet **"Darets"** 🏦
2. Cliquez sur le bouton **"+"** en haut à droite
3. Remplissez :
   - Nom: `"Test Daret"`
   - Montant: `500`
   - Ajouter 3 membres: Ahmed, Fatima, Hassan
4. Cliquez **"Créer la Daret"**

### 4. Tester les fonctionnalités (2 minutes)

**Sur la carte créée:**
- Cliquez dessus pour voir les détails
- Cliquez **"Marquer comme reçu"** pour compléter un tour
- Allez dans l'historique voir le tour enregistré
- Regardez les statistiques se mettre à jour

**Voilà!** ✅ Vous avez tout ce qu'il faut

---

## 💻 Quick Start en code

### Créer une Daret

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
        { name: "Hassan" },
      ]
    });
    console.log("✅ Créée:", daret.id);
  };

  return (
    <Button title="Créer" onPress={handleCreate} />
  );
}
```

### Utiliser les données

```javascript
import { useDaret } from './src/context/DaretContext';

export function MyComponent() {
  const { darets, getDaretStats } = useDaret();

  // Lister les darets
  console.log("Darets:", darets.length);

  // Statistiques d'une Daret
  const stats = getDaretStats('daret_id');
  console.log("Total versé:", stats.totalContributed);
}
```

### Enregistrer un tour

```javascript
import { useDaret } from './src/context/DaretContext';

export function MyComponent() {
  const { getDaretById, completeDaretRound } = useDaret();

  const handleComplete = async (daretId) => {
    const daret = getDaretById(daretId);
    console.log(`${daret.members[daret.currentRoundIndex].name} reçoit la somme!`);
    
    await completeDaretRound(daretId);
    console.log("✅ Tour enregistré");
  };

  return (
    <Button title="Marquer comme reçu" onPress={() => handleComplete('daret_123')} />
  );
}
```

---

## 🎨 Personnaliser rapidement

### Changer les couleurs

```javascript
// src/constants/theme.js
export const COLORS = {
  primary: '#006233',   // ← Changer la couleur primaire
  secondary: '#c1272d', // ← Changer la couleur secondaire
};
```

### Ajouter un emoji au titre

```javascript
// Dans DaretListScreen.js, ligne ~50
<Text style={styles.headerTitle}>🏦 Mes Darets</Text>
// Remplacer 🏦 par votre emoji préféré
```

### Changer le montant par défaut

```javascript
// src/constants/daretConfig.js
export const DARET_DEFAULTS = {
  monthlyAmount: 500,  // ← Changer la valeur par défaut
  // ...
};
```

---

## 🐛 Problèmes courants

### ❌ "Module not found: DaretContext"

**Cause:** `DaretProvider` manquant dans `App.js`

**Fix:**
```javascript
// App.js - vérifier que vous avez:
import { DaretProvider } from './src/context/DaretContext';

export default function App() {
  return (
    <DaretProvider>
      {/* ... */}
    </DaretProvider>
  );
}
```

### ❌ "useDaret must be used within DaretProvider"

**Cause:** Composant en dehors du provider

**Fix:** Vérifier que les composants utilisant `useDaret()` sont SOUS `<DaretProvider>`

### ❌ "Cannot read property 'darets' of undefined"

**Cause:** Hook utilisé en dehors d'un composant ou avant le render

**Fix:**
```javascript
// ❌ ERREUR
const useDaretData = () => {
  const { darets } = useDaret(); // ❌ En dehors d'un composant!
}

// ✅ CORRECT
export function MyComponent() {
  const { darets } = useDaret(); // ✅ Dans le composant
}
```

### ❌ Les données ne se sauvegardent pas

**Cause:** L'utilisateur n'est pas authentifié

**Fix:** Vérifier que l'utilisateur est connecté:
```javascript
import { useBudget } from './src/context/BudgetContext';

export function MyComponent() {
  const { user } = useBudget();
  if (!user) return <Text>Connectez-vous d'abord</Text>;
  
  const { darets } = useDaret(); // Maintenant c'est safe
}
```

---

## 📚 Après le Quick Start

### Pour en savoir plus:

1. **Lire le guide complet:**
   ```
   DARET_GUIDE.md
   ```

2. **Voir les 10 exemples:**
   ```
   examples/daretExamples.js
   ```

3. **Consulter l'API:**
   ```
   DARET_GUIDE.md → Section "API/Hooks"
   ```

4. **Checker la config:**
   ```
   src/constants/daretConfig.js
   ```

---

## 🚀 Prochaines étapes

**Maintenant que ça marche:**

1. **Tester les cas d'usage:**
   - Créer plusieurs darets
   - Ajouter/Retirer des membres
   - Compléter 5-6 tours
   - Vérifier les stats

2. **Intégrer à votre UI:**
   - Ajouter des appels à `useDaret()` dans vos composants
   - Afficher les darets actives à la maison
   - Ajouter des widgets

3. **Ajouter des features:**
   - Notifications mensuelles
   - Export PDF
   - Partage WhatsApp
   - Sync Firebase

4. **Personnaliser:**
   - Couleurs
   - Textes
   - Validations
   - Comportement

---

## 🎯 Cas d'usage rapides

### Afficher les Darets actives à la maison

```javascript
import { useDaret } from './src/context/DaretContext';
import { View, Text, FlatList } from 'react-native';

export function HomeWidgetDarets() {
  const { darets } = useDaret();
  const active = darets.filter(d => d.status === 'active');

  return (
    <View>
      <Text style={{ fontSize: 16, fontWeight: 'bold' }}>
        Darets actives: {active.length}
      </Text>
      <FlatList
        data={active}
        renderItem={({ item }) => (
          <Text>🏦 {item.name}</Text>
        )}
        keyExtractor={item => item.id}
      />
    </View>
  );
}
```

### Afficher les rappels de paiement

```javascript
import { useDaret } from './src/context/DaretContext';
import { generatePaymentReminders } from './src/utils/daretHelpers';

export function PaymentReminders() {
  const { darets } = useDaret();

  return (
    <View>
      {darets.map(daret => {
        const reminders = generatePaymentReminders(daret);
        return (
          <View key={daret.id}>
            {reminders.map((r, i) => (
              <Text key={i}>💬 {r.name}: {r.message}</Text>
            ))}
          </View>
        );
      })}
    </View>
  );
}
```

### Afficher le prochain bénéficiaire

```javascript
import { useDaret } from './src/context/DaretContext';

export function NextBeneficiary() {
  const { darets } = useDaret();

  return (
    <View>
      {darets.map(daret => {
        const next = daret.members[daret.currentRoundIndex];
        return (
          <View key={daret.id}>
            <Text>📌 {daret.name}</Text>
            <Text>
              Prochain: {next?.name} 
              (Tour #{daret.roundHistory.length + 1})
            </Text>
          </View>
        );
      })}
    </View>
  );
}
```

---

## ✅ Checklist pour débuter

- [ ] App lancée ✅
- [ ] Onglet "Darets" visible
- [ ] Bouton "+" cliquable
- [ ] Créer une Daret test
- [ ] Voir la Daret dans la liste
- [ ] Cliquer pour voir les détails
- [ ] Enregistrer un tour
- [ ] Voir l'historique
- [ ] Vérifier les stats
- [ ] Lire DARET_GUIDE.md

**Tout bon?** → C'est prêt! 🎉

---

## 📞 Aide rapide

| Problème | Solution |
|----------|----------|
| App crash au démarrage | Vérifier que DaretProvider est dans App.js |
| Onglet "Darets" manquant | Vérifier la Tab.Navigator dans App.js |
| Données non sauvegardées | Vérifier que l'utilisateur est loggé |
| Hook error | Utiliser useDaret() DANS un composant |
| Styles bizarres | Vérifier les imports de `lucide-react-native` |

---

**Durée totale:** ~5 minutes ⏱️  
**Complexité:** Très facile 😊  
**Prêt?** → Allez-y! 🚀
