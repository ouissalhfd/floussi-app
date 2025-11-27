import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, StatusBar, Modal, TextInput, FlatList, Alert, KeyboardAvoidingView
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useBudget } from '../context/BudgetContext';
import { COLORS } from '../constants/theme';
import { PiggyBank, ArrowUpCircle, ArrowDownCircle, Target, Edit2, Trash2, X } from 'lucide-react-native';

export default function Sando9tiScreen({ navigation }) {
  const { theme } = useTheme();
  
  // ✅ ON RÉCUPÈRE 'addTransaction' DU CONTEXTE
  const { goals, addGoal, updateGoal, deleteGoal, addTransaction } = useBudget();
  
  const [modalType, setModalType] = useState(null);
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [amountInput, setAmountInput] = useState('');
  const [newGoalName, setNewGoalName] = useState('');
  const [newGoalTarget, setNewGoalTarget] = useState('');

  const totalSaved = goals.reduce((acc, goal) => acc + goal.saved, 0);

  // --- 1. CRÉER ---
  const handleCreateGoal = async () => {
    if (!newGoalName || !newGoalTarget) return;
    await addGoal({
      id: Date.now().toString(),
      name: newGoalName,
      target: parseFloat(newGoalTarget),
      saved: 0
    });
    closeModal();
  };

  // --- 2. DÉPOSER (Modifié) ---
  const handleDeposit = async () => {
    if (!selectedGoal || !amountInput) return;
    const amount = parseFloat(amountInput);
    
    // A. On met à jour la tirelire
    await updateGoal({ 
        ...selectedGoal, 
        saved: selectedGoal.saved + amount 
    });

    // B. ✅ ON CRÉE UNE DÉPENSE AUTOMATIQUE DANS L'ACCUEIL
    await addTransaction({
        id: Date.now().toString(),
        title: `Épargne : ${selectedGoal.name}`,
        amount: amount,
        type: 'expense', // C'est une sortie d'argent du compte courant
        category: 'epargne', // ID de la catégorie Épargne (icône cochon)
        date: new Date().toISOString(),
        dateISO: new Date().toISOString()
    });
    
    closeModal();
    Alert.alert("Succès", `500 DH ajoutés à ${selectedGoal.name} et déduits de ton solde ! 📉`);
  };

  // --- 3. RETIRER (Modifié) ---
  const handleWithdraw = async () => {
    if (!selectedGoal || !amountInput) return;
    const amount = parseFloat(amountInput);

    if (amount > selectedGoal.saved) {
      Alert.alert("Erreur", "Solde insuffisant !");
      return;
    }
    
    // A. On met à jour la tirelire
    await updateGoal({ 
        ...selectedGoal, 
        saved: selectedGoal.saved - amount 
    });

    // B. ✅ ON CRÉE UNE ENTRÉE D'ARGENT DANS L'ACCUEIL
    await addTransaction({
        id: Date.now().toString(),
        title: `Retrait Épargne : ${selectedGoal.name}`,
        amount: amount,
        type: 'income', // L'argent revient dans la poche disponible
        category: 'revenu',
        date: new Date().toISOString(),
        dateISO: new Date().toISOString()
    });
    
    closeModal();
    Alert.alert("Retrait", `Tu as récupéré ${amount} DH dans ton solde disponible ! 📈`);
  };

  // --- 4. SUPPRIMER ---
  const handleDeleteGoal = (id) => {
    Alert.alert("Supprimer", "Voulez-vous supprimer cet objectif ?", [
      { text: "Annuler", style: "cancel" },
      { text: "Supprimer", style: "destructive", onPress: () => deleteGoal(id) }
    ]);
  };

  const closeModal = () => {
    setModalType(null); setSelectedGoal(null); setAmountInput(''); setNewGoalName(''); setNewGoalTarget('');
  };

  const renderGoalCard = (goal) => {
    const percentage = goal.target > 0 ? Math.min((goal.saved / goal.target) * 100, 100) : 0;
    
    return (
      <View key={goal.id} style={[styles.goalCard, { backgroundColor: theme.card }]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
            <View style={{ flex: 1 }}>
                <Text style={[styles.goalTitle, { color: theme.text }]}>{goal.name}</Text>
                <Text style={{ color: theme.subText, marginTop: 4, fontSize: 14 }}>
                    {goal.saved.toLocaleString()} DH <Text style={{fontSize:12}}>/ {goal.target.toLocaleString()} DH</Text>
                </Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 15, alignItems: 'center' }}>
                <TouchableOpacity><Edit2 size={20} color="#3b82f6" /></TouchableOpacity>
                <TouchableOpacity onPress={() => handleDeleteGoal(goal.id)}>
                    <Trash2 size={20} color="#ef4444" />
                </TouchableOpacity>
            </View>
        </View>
        <View style={{ height: 8, backgroundColor: theme.bg, borderRadius: 4, overflow: 'hidden' }}>
            <View style={{ width: `${percentage}%`, height: '100%', backgroundColor: '#fbbf24', borderRadius: 4 }} />
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.mode === 'dark' ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
             <Text style={[styles.headerTitle, { color: theme.text }]}>Sando9ti</Text>
             <Text style={[styles.headerSubtitle, { color: theme.subText }]}>Tirelire et Objectifs d'Épargne</Text>
        </View>

        <View style={styles.heroCard}>
            <PiggyBank size={40} color="#fff" style={{ marginBottom: 10 }} />
            <Text style={styles.heroLabel}>Solde Total Sando9ti</Text>
            <Text style={styles.heroAmount}>{totalSaved.toLocaleString()} DH</Text>
        </View>

        <View style={styles.actionsRow}>
            <TouchableOpacity onPress={() => setModalType('deposit')} style={[styles.actionBtn, { backgroundColor: theme.card }]}>
                <ArrowUpCircle size={28} color="#10b981" />
                <Text style={[styles.actionLabel, { color: theme.text }]}>Déposer</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setModalType('withdraw')} style={[styles.actionBtn, { backgroundColor: theme.card }]}>
                <ArrowDownCircle size={28} color="#ef4444" />
                <Text style={[styles.actionLabel, { color: theme.text }]}>Retirer</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setModalType('create')} style={[styles.actionBtn, { backgroundColor: theme.card }]}>
                <Target size={28} color="#3b82f6" />
                <Text style={[styles.actionLabel, { color: theme.text }]}>Nouvel Obj.</Text>
            </TouchableOpacity>
        </View>

        <Text style={[styles.sectionTitle, { color: theme.text }]}>Objectifs</Text>
        <View style={{ gap: 15 }}>
            {goals.length === 0 ? (
                <Text style={{color: theme.subText, textAlign:'center', marginTop: 20}}>Aucun objectif. Crée-en un !</Text>
            ) : (
                goals.map(renderGoalCard)
            )}
        </View>
        <View style={{height: 40}} />
      </ScrollView>

      {/* MODALE */}
      <Modal visible={modalType !== null} transparent animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
                <View style={styles.modalHeader}>
                    <Text style={[styles.modalTitle, { color: theme.text }]}>
                        {modalType === 'create' ? 'Nouvel Objectif' : modalType === 'deposit' ? 'Déposer' : 'Retirer'}
                    </Text>
                    <TouchableOpacity onPress={closeModal}><X size={24} color={theme.subText} /></TouchableOpacity>
                </View>

                {modalType === 'create' && (
                    <>
                        <Text style={[styles.label, { color: theme.text }]}>Nom</Text>
                        <TextInput style={[styles.input, { color: theme.text, borderColor: theme.border }]} value={newGoalName} onChangeText={setNewGoalName} placeholder="Ex: Voiture" placeholderTextColor={theme.subText} />
                        <Text style={[styles.label, { color: theme.text }]}>Montant Cible</Text>
                        <TextInput style={[styles.input, { color: theme.text, borderColor: theme.border }]} value={newGoalTarget} onChangeText={setNewGoalTarget} keyboardType="numeric" placeholder="Ex: 50000" placeholderTextColor={theme.subText} />
                        <TouchableOpacity onPress={handleCreateGoal} style={styles.confirmBtn}><Text style={styles.confirmBtnText}>Créer</Text></TouchableOpacity>
                    </>
                )}

                {(modalType === 'deposit' || modalType === 'withdraw') && (
                    <>
                        <Text style={[styles.label, { color: theme.text }]}>Choisir l'objectif :</Text>
                        <FlatList 
                            data={goals}
                            keyExtractor={item => item.id}
                            style={{maxHeight: 150, marginBottom: 15}}
                            renderItem={({item}) => (
                                <TouchableOpacity onPress={() => setSelectedGoal(item)} style={[styles.goalSelectorItem, { backgroundColor: selectedGoal?.id === item.id ? COLORS.primary : theme.bg }]}>
                                    <Text style={{color: selectedGoal?.id === item.id ? '#fff' : theme.text}}>{item.name}</Text>
                                    <Text style={{color: selectedGoal?.id === item.id ? '#fff' : theme.subText, fontSize: 12}}>{item.saved} DH</Text>
                                </TouchableOpacity>
                            )}
                        />
                        {selectedGoal && (
                            <>
                                <Text style={[styles.label, { color: theme.text }]}>Montant</Text>
                                <TextInput style={[styles.input, { color: theme.text, borderColor: theme.border }]} value={amountInput} onChangeText={setAmountInput} keyboardType="numeric" placeholder="0" placeholderTextColor={theme.subText} />
                                <TouchableOpacity onPress={modalType === 'deposit' ? handleDeposit : handleWithdraw} style={[styles.confirmBtn, { backgroundColor: modalType === 'deposit' ? COLORS.primary : '#ef4444' }]}>
                                    <Text style={styles.confirmBtnText}>Valider</Text>
                                </TouchableOpacity>
                            </>
                        )}
                    </>
                )}
            </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 20 : 60, paddingHorizontal: 20 },
  header: { marginBottom: 20 },
  headerTitle: { fontSize: 28, fontWeight: 'bold' },
  headerSubtitle: { fontSize: 16 },
  heroCard: { backgroundColor: '#198754', borderRadius: 20, padding: 25, alignItems: 'center', marginBottom: 25, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 5, elevation: 5 },
  heroLabel: { color: 'rgba(255,255,255,0.9)', fontSize: 16, marginBottom: 5 },
  heroAmount: { color: '#fff', fontSize: 36, fontWeight: 'bold' },
  actionsRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, marginBottom: 25 },
  actionBtn: { flex: 1, paddingVertical: 20, borderRadius: 15, alignItems: 'center', justifyContent: 'center', gap: 8, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 },
  actionLabel: { fontWeight: '600', fontSize: 13 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
  goalCard: { borderRadius: 15, padding: 15, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2 },
  goalTitle: { fontSize: 16, fontWeight: 'bold' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalContent: { borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 25, minHeight: 300 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold' },
  label: { fontSize: 14, marginBottom: 8, fontWeight: '600' },
  input: { borderWidth: 1, borderRadius: 12, padding: 15, fontSize: 16, marginBottom: 20 },
  confirmBtn: { backgroundColor: COLORS.primary, padding: 15, borderRadius: 12, alignItems: 'center' },
  confirmBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  goalSelectorItem: { padding: 15, borderRadius: 10, marginBottom: 8, flexDirection: 'row', justifyContent: 'space-between' }
});