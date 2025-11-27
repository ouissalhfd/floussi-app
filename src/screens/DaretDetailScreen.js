import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, Alert, Platform, StatusBar
} from 'react-native';
import {
  ArrowLeft, Calendar, CheckCircle, Clock, Pause, Play, Plus, Trash2, Users, TrendingUp
} from 'lucide-react-native';
import { COLORS } from '../constants/theme';
import { useDaret } from '../context/DaretContext';
import { useTheme } from '../context/ThemeContext';
import { useBudget } from '../context/BudgetContext'; 
import { generateId } from '../utils/daretHelpers';

export const DaretDetailScreen = ({ route, navigation }) => {
  const { daretId } = route.params;
  const { getDaretById, updateDaret, deleteDaret, pauseDaret, resumeDaret } = useDaret();
  const { theme } = useTheme();
  const { addTransaction, user } = useBudget(); 

  const daret = getDaretById(daretId);
  const [modalVisible, setModalVisible] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');

  if (!daret) return null;

  const currentRound = daret.currentRoundIndex + 1;
  const currentRecipient = daret.members[daret.currentRoundIndex];
  const potAmount = daret.monthlyAmount * daret.members.length;
  const isCompleted = currentRound > daret.totalCycles;

  const totalPaid = daret.currentRoundIndex * daret.monthlyAmount; // Correction calcul : Ce que j'ai payé moi

  const handleDelete = () => {
    Alert.alert(
      'Supprimer', 'Voulez-vous vraiment supprimer cette Daret ?',
      [{ text: 'Annuler', style: 'cancel' }, { text: 'Supprimer', style: 'destructive', onPress: () => { deleteDaret(daretId); navigation.goBack(); } }]
    );
  };

  const handleAddMember = () => {
    if (newMemberName.trim()) {
      const updatedMembers = [...daret.members, {
        id: generateId(), name: newMemberName.trim(), joinedAt: new Date().toISOString(), status: 'active'
      }];
      updateDaret(daret.id, { members: updatedMembers, totalCycles: updatedMembers.length });
      setNewMemberName(''); setModalVisible(false);
    }
  };

  // --- LOGIQUE COMPTABLE INTELLIGENTE ---
  const handleCompleteRound = async () => {
    if (isCompleted) return;

    Alert.alert(
      `Fin du tour de ${currentRecipient?.name}`,
      "Qui reçoit la cagnotte ce mois-ci ?",
      [
        { text: "Annuler", style: "cancel" },
        
        // CAS 1 : C'EST UN AUTRE -> JE DOIS PAYER MA PART
        { 
          text: "👤 Un autre membre", 
          onPress: () => {
             Alert.alert(
               "Cotisation mensuelle",
               `Voulez-vous déduire votre part (${daret.monthlyAmount} DH) de votre solde Accueil ?`,
               [
                 { 
                   text: "Non, juste valider", 
                   onPress: () => advanceRoundLogic() 
                 },
                 { 
                   text: "Oui, payer & valider", 
                   onPress: async () => {
                     await advanceRoundLogic();
                     // DÉPENSE AUTOMATIQUE (Ma part)
                     await addTransaction({
                        id: Date.now().toString(),
                        title: `Daret : Cotisation pour ${currentRecipient?.name}`,
                        amount: parseFloat(daret.monthlyAmount),
                        type: 'expense', // <--- C'est une sortie d'argent !
                        category: 'daret',
                        date: new Date().toISOString(),
                        dateISO: new Date().toISOString()
                     });
                     Alert.alert("Payé ! 💸", `Votre cotisation de ${daret.monthlyAmount} DH a été déduite.`);
                   }
                 }
               ]
             );
          }
        },

        // CAS 2 : C'EST MOI -> JE REÇOIS LE POT
        { 
          text: "💰 C'est moi !", 
          onPress: async () => {
            await advanceRoundLogic();
            // REVENU AUTOMATIQUE (Le Pot)
            await addTransaction({
                id: Date.now().toString(),
                title: `Daret : Mon tour (${daret.name})`,
                amount: parseFloat(potAmount),
                type: 'income', // <--- C'est une entrée d'argent !
                category: 'daret',
                date: new Date().toISOString(),
                dateISO: new Date().toISOString()
            });
            Alert.alert("Félicitations 🤑", `${potAmount} DH ont été ajoutés à ton solde !`);
          } 
        }
      ]
    );
  };

  const advanceRoundLogic = async () => {
    const newHistory = [...daret.roundHistory, {
        roundNumber: currentRound, recipientId: currentRecipient.id, amount: potAmount, date: new Date().toISOString(), status: 'completed'
    }];
    const nextDate = new Date(); nextDate.setMonth(nextDate.getMonth() + 1);
    
    await updateDaret(daret.id, { 
        roundHistory: newHistory, 
        currentRoundIndex: daret.currentRoundIndex + 1, 
        nextDueDate: nextDate.toISOString() 
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.mode === 'dark' ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent />

      {/* HEADER */}
      <View style={[styles.header, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>{daret.name}</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => daret.status === 'active' ? pauseDaret(daretId) : resumeDaret(daretId)}>
            {daret.status === 'active' ? <Pause size={24} color={theme.subText} /> : <Play size={24} color={COLORS.primary} />}
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDelete} style={{ marginLeft: 15 }}>
            <Trash2 size={24} color="#ef4444" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* CARTE STATUS */}
        <View style={[styles.mainCard, { backgroundColor: daret.status === 'active' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)' }]}>
          <View style={styles.statusRow}>
            <View style={styles.statusBadge}>
              <View style={[styles.statusDot, { backgroundColor: daret.status === 'active' ? '#10b981' : '#ef4444' }]} />
              <Text style={[styles.statusText, { color: daret.status === 'active' ? '#10b981' : '#ef4444' }]}>
                {isCompleted ? 'TERMINÉE' : daret.status === 'active' ? 'EN COURS' : 'PAUSÉE'}
              </Text>
            </View>
            <Text style={[styles.amountText, { color: theme.text }]}>{daret.monthlyAmount} <Text style={{fontSize:14, fontWeight:'normal', color: theme.subText}}>DH/mois</Text></Text>
          </View>
          <Text style={{ color: theme.subText, marginTop: 5 }}>
            Prochain tour : <Text style={{fontWeight:'bold', color: theme.text}}>{new Date(daret.nextDueDate || Date.now()).toLocaleDateString()}</Text>
          </Text>
        </View>

        {/* STATS */}
        <View style={styles.statsGrid}>
          <StatBox label="Pot Mensuel" value={`${potAmount} DH`} icon={TrendingUp} theme={theme} />
          <StatBox label="Avancement" value={`${currentRound}/${daret.totalCycles}`} icon={Clock} theme={theme} />
          <StatBox label="Membres" value={daret.members.length} icon={Users} theme={theme} />
        </View>

        {/* BÉNÉFICIAIRE ACTUEL */}
        {!isCompleted && (
          <View style={[styles.sectionCard, { backgroundColor: theme.card }]}>
            <View style={styles.cardHeader}>
                <Text style={[styles.sectionTitle, { color: theme.subText }]}>Bénéficiaire du Tour #{currentRound}</Text>
                <View style={{backgroundColor: COLORS.primary, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4}}>
                    <Text style={{color: '#fff', fontSize: 10, fontWeight: 'bold'}}>ACTUEL</Text>
                </View>
            </View>
            
            <Text style={[styles.recipientName, { color: theme.text }]}>{currentRecipient?.name}</Text>
            <Text style={[styles.recipientAmount, { color: theme.subText }]}>Doit recevoir : <Text style={{color: COLORS.primary, fontWeight: 'bold'}}>{potAmount} DH</Text></Text>
            
            <TouchableOpacity style={styles.actionBtn} onPress={handleCompleteRound}>
              <CheckCircle size={20} color="#fff" />
              <Text style={styles.actionBtnText}>Valider le tour</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* STATISTIQUES GLOBALES */}
        <View style={[styles.sectionCard, { backgroundColor: theme.card }]}>
            <View style={{flexDirection:'row', alignItems:'center', gap: 8, marginBottom: 15}}>
                <TrendingUp size={20} color={COLORS.primary} />
                <Text style={[styles.cardTitle, { color: theme.text }]}>Statistiques Globales</Text>
            </View>
            <View style={{flexDirection:'row', gap: 10}}>
                <View style={[styles.miniStat, { backgroundColor: theme.bg }]}>
                    <Text style={[styles.miniStatLabel, { color: theme.subText }]}>J'ai versé</Text>
                    <Text style={[styles.miniStatValue, { color: COLORS.primary }]}>{totalPaid} DH</Text>
                </View>
                <View style={[styles.miniStat, { backgroundColor: theme.bg }]}>
                    <Text style={[styles.miniStatLabel, { color: theme.subText }]}>Tours Complétés</Text>
                    <Text style={[styles.miniStatValue, { color: theme.text }]}>{daret.currentRoundIndex}</Text>
                </View>
            </View>
        </View>

        {/* LISTE DES MEMBRES */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.listTitle, { color: theme.text }]}>Membres & Ordre</Text>
          <TouchableOpacity onPress={() => setModalVisible(true)} style={styles.smallAddBtn}>
            <Plus size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        {daret.members.map((member, index) => {
           const isCurrent = index === daret.currentRoundIndex;
           const isDone = index < daret.currentRoundIndex;
           return (
            <View key={member.id} style={[styles.memberCard, { backgroundColor: theme.card, borderColor: isCurrent ? COLORS.primary : 'transparent', borderWidth: isCurrent ? 1 : 0 }]}>
              <View style={[styles.memberAvatar, { backgroundColor: isCurrent ? COLORS.primary : isDone ? '#10b981' : theme.border }]}>
                <Text style={[styles.avatarText, { color: isDone || isCurrent ? '#fff' : theme.subText }]}>{index + 1}</Text>
              </View>
              <View style={{flex:1, marginLeft:12}}>
                <Text style={[styles.memberName, { color: theme.text }]}>{member.name}</Text>
                <Text style={[styles.memberDate, { color: theme.subText }]}>
                   {isDone ? '✅ A reçu' : isCurrent ? '⏳ Tour en cours' : '📅 En attente'}
                </Text>
              </View>
              <Text style={{ color: theme.text, fontWeight:'bold' }}>{daret.monthlyAmount} DH</Text>
            </View>
           );
        })}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* MODAL AJOUT MEMBRE */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Nouveau Membre</Text>
            <TextInput 
              style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.bg }]}
              placeholder="Nom du membre"
              placeholderTextColor={theme.subText}
              value={newMemberName}
              onChangeText={setNewMemberName}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={{padding: 10}}>
                <Text style={{ color: theme.subText }}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleAddMember}>
                <Text style={{ color: '#fff', fontWeight:'bold' }}>Ajouter</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
};

const StatBox = ({ label, value, icon: Icon, theme }) => (
    <View style={[styles.statBox, { backgroundColor: theme.card }]}>
        <Icon size={18} color={theme.subText} style={{marginBottom: 5}} />
        <Text style={[styles.statValue, { color: theme.text }]}>{value}</Text>
        <Text style={[styles.statLabel, { color: theme.subText }]}>{label}</Text>
    </View>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { 
      paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 15 : 60, 
      paddingBottom: 15, 
      paddingHorizontal: 20, 
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1 
  },
  headerTitle: { fontSize: 20, fontWeight: 'bold' },
  headerActions: { flexDirection: 'row', alignItems: 'center' },
  scrollContent: { padding: 20 },
  mainCard: { padding: 20, borderRadius: 16, marginBottom: 15 },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase' },
  amountText: { fontSize: 22, fontWeight: 'bold' },
  statsGrid: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  statBox: { flex: 1, padding: 15, borderRadius: 12, alignItems: 'center', justifyContent: 'center', shadowColor: "#000", shadowOpacity: 0.05, elevation: 2 },
  statLabel: { fontSize: 10, marginTop: 2 },
  statValue: { fontSize: 16, fontWeight: 'bold' },
  sectionCard: { padding: 20, borderRadius: 16, marginBottom: 20, shadowColor: "#000", shadowOpacity: 0.05, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  sectionTitle: { fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  cardTitle: { fontSize: 16, fontWeight: 'bold' },
  recipientName: { fontSize: 26, fontWeight: 'bold', marginBottom: 5 },
  recipientAmount: { fontSize: 15, marginBottom: 20 },
  actionBtn: { backgroundColor: COLORS.primary, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 14, borderRadius: 12, gap: 8 },
  actionBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  miniStat: { flex: 1, padding: 15, borderRadius: 10, alignItems: 'center' },
  miniStatLabel: { fontSize: 12, marginBottom: 5 },
  miniStatValue: { fontSize: 18, fontWeight: 'bold' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, marginTop: 10 },
  listTitle: { fontSize: 18, fontWeight: 'bold' },
  smallAddBtn: { backgroundColor: COLORS.primary, width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  memberCard: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, marginBottom: 8 },
  memberAvatar: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontWeight: 'bold' },
  memberName: { fontSize: 16, fontWeight: 'bold' },
  memberDate: { fontSize: 12 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 },
  modalContent: { padding: 25, borderRadius: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  input: { borderWidth: 1, borderRadius: 12, padding: 15, marginBottom: 25, fontSize: 16 },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  saveBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 25, paddingVertical: 12, borderRadius: 10 }
});