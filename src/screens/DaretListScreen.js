import { AlertCircle, ArrowRight, Plus, X, Filter } from 'lucide-react-native';
import { useState } from 'react';
import {
  Alert, FlatList, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Platform, StatusBar
} from 'react-native';
import { COLORS } from '../constants/theme';
import { useDaret } from '../context/DaretContext';
import { useTheme } from '../context/ThemeContext';
import { generateId } from '../utils/daretHelpers';

/**
 * 📋 Écran principal : LISTE DES DARETS
 */
export const DaretListScreen = ({ navigation }) => {
  const { darets, loading, deleteDaret, pauseDaret, resumeDaret } = useDaret();
  const { theme } = useTheme();
  const [filterStatus, setFilterStatus] = useState('all'); 

  const safeDarets = darets || [];
  
  // Filtrage
  const filtered = filterStatus === 'all'
    ? safeDarets
    : safeDarets.filter(d => d.status === filterStatus);

  // Gestion Suppression
  const handleDeleteDaret = (daretId, daretName) => {
    Alert.alert(
      'Supprimer',
      `Supprimer définitivement "${daretName}" ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Supprimer', onPress: () => deleteDaret(daretId), style: 'destructive' },
      ]
    );
  };

  // Gestion Pause/Reprise
  const handleToggleDaret = (daret) => {
    if (daret.status === 'active') pauseDaret(daret.id);
    else resumeDaret(daret.id);
  };

  // Chargement
  if (loading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: theme.bg }]}>
        <Text style={[styles.loadingText, { color: theme.text }]}>Chargement...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={theme.mode === 'dark' ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent />

      {/* --- HEADER --- */}
      <View style={[styles.header, { backgroundColor: theme.bg, borderBottomColor: theme.border }]}>
        <View>
            <Text style={[styles.headerTitle, { color: theme.text }]}>Mes Darets</Text>
            <Text style={{ color: theme.subText, fontSize: 13 }}>Gère tes cercles d'épargne</Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('CreateDaret')}
        >
          <Plus size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* --- FILTRES --- */}
      <View style={styles.filterContainer}>
        {['all', 'active', 'paused'].map(status => {
            const labels = { all: 'Toutes', active: 'En cours', paused: 'Pausées' };
            const isActive = filterStatus === status;
            return (
              <TouchableOpacity
                key={status}
                style={[
                  styles.filterBtn,
                  { backgroundColor: isActive ? COLORS.primary : theme.card, borderColor: isActive ? COLORS.primary : theme.border }
                ]}
                onPress={() => setFilterStatus(status)}
              >
                <Text style={[
                    styles.filterText,
                    { color: isActive ? '#fff' : theme.subText, fontWeight: isActive ? 'bold' : 'normal' }
                  ]}
                >
                  {labels[status]}
                </Text>
              </TouchableOpacity>
            );
        })}
      </View>

      {/* --- LISTE --- */}
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
            <View style={styles.emptyContainer}>
                <View style={[styles.emptyIcon, { backgroundColor: theme.card }]}>
                    <Filter size={32} color={theme.subText} />
                </View>
                <Text style={[styles.emptyTitle, { color: theme.text }]}>Aucune Daret trouvée</Text>
                <Text style={[styles.emptySubtitle, { color: theme.subText }]}>
                    Commence par créer une nouvelle Daret avec le bouton + en haut.
                </Text>
            </View>
        }
        renderItem={({ item: daret }) => (
          <DaretListItem
            daret={daret}
            theme={theme}
            onPress={() => navigation.navigate('DaretDetail', { daretId: daret.id })}
            onDelete={() => handleDeleteDaret(daret.id, daret.name)}
            onToggle={() => handleToggleDaret(daret)}
          />
        )}
      />
    </View>
  );
};

/**
 * Composant Carte Daret (Design Amélioré)
 */
const DaretListItem = ({ daret, theme, onPress, onDelete, onToggle }) => {
  const members = daret.members || [];
  const nextRecipient = members[daret.currentRoundIndex];
  const isOverdue = daret.nextDueDate && new Date(daret.nextDueDate) < new Date();

  return (
    <TouchableOpacity 
      style={[styles.card, { backgroundColor: theme.card }]} 
      onPress={onPress} 
      activeOpacity={0.8}
    >
      {/* Ligne colorée à gauche pour le statut */}
      <View style={[styles.statusLine, { backgroundColor: daret.status === 'active' ? COLORS.primary : '#ef4444' }]} />

      <View style={styles.cardContent}>
        
        {/* Haut de la carte */}
        <View style={styles.cardHeader}>
          <View>
              <Text style={[styles.cardTitle, { color: theme.text }]}>{daret.name}</Text>
              <Text style={[styles.cardAmount, { color: theme.subText }]}>
                  {daret.monthlyAmount} <Text style={{fontSize: 12}}>DH/mois</Text>
              </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: daret.status === 'active' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)' }]}>
             <View style={[styles.statusDot, { backgroundColor: daret.status === 'active' ? '#10b981' : '#ef4444' }]} />
          </View>
        </View>

        {/* Infos Milieu */}
        <View style={styles.cardStats}>
            <View>
                <Text style={[styles.statLabel, { color: theme.subText }]}>Membres</Text>
                <Text style={[styles.statValue, { color: theme.text }]}>{members.length}</Text>
            </View>
            <View>
                <Text style={[styles.statLabel, { color: theme.subText }]}>Tours</Text>
                <Text style={[styles.statValue, { color: theme.text }]}>
                    {daret.roundHistory?.length || 0}/{daret.totalCycles || 0}
                </Text>
            </View>
            
            {/* Actions Rapides */}
            <View style={{flexDirection: 'row', gap: 8}}>
                <TouchableOpacity onPress={onToggle} style={[styles.miniBtn, { backgroundColor: theme.bg }]}>
                    {daret.status === 'active' ? <Text>⏸️</Text> : <Text>▶️</Text>}
                </TouchableOpacity>
                <TouchableOpacity onPress={onDelete} style={[styles.miniBtn, { backgroundColor: '#fee2e2' }]}>
                    <X size={16} color="#dc2626" />
                </TouchableOpacity>
            </View>
        </View>

        {/* Bas de carte : Prochain */}
        <View style={[styles.nextSection, { backgroundColor: theme.bg }]}>
            {nextRecipient ? (
                <Text style={[styles.nextText, { color: theme.text }]}>
                    Prochain : <Text style={{fontWeight: 'bold', color: COLORS.primary}}>{nextRecipient.name}</Text>
                </Text>
            ) : (
                <Text style={[styles.nextText, { color: theme.subText }]}>Terminée</Text>
            )}
            
            {isOverdue && (
                <View style={{flexDirection:'row', alignItems:'center', gap:4}}>
                    <AlertCircle size={14} color="#ef4444" />
                    <Text style={{fontSize:12, color:'#ef4444', fontWeight:'bold'}}>Retard</Text>
                </View>
            )}
        </View>

      </View>
    </TouchableOpacity>
  );
};

/**
 * Écran Création avec Thème (QUI MANQUAIT DANS TON COPY/PASTE)
 */
export const CreateDaretScreen = ({ navigation }) => {
  const { createDaret } = useDaret();
  const { theme } = useTheme(); 
  const [step, setStep] = useState(1);
  const [daretName, setDaretName] = useState('');
  const [monthlyAmount, setMonthlyAmount] = useState('');
  const [members, setMembers] = useState([]);
  const [memberName, setMemberName] = useState('');

  const handleAddMember = () => {
    if (memberName.trim()) {
      setMembers([...members, { id: generateId(), name: memberName.trim() }]);
      setMemberName('');
    }
  };

  const handleRemoveMember = (memberId) => setMembers(members.filter(m => m.id !== memberId));

  const handleCreateDaret = async () => {
    if (!daretName.trim() || !monthlyAmount || members.length < 2) return;
    try {
      await createDaret({
        name: daretName.trim(),
        monthlyAmount: parseFloat(monthlyAmount),
        members: members.map(m => ({
          id: m.id || generateId(),
          name: m.name,
          joinedAt: new Date().toISOString(),
          status: 'active',
        })),
        roundHistory: [], currentRoundIndex: 0, totalCycles: members.length
      });
      Alert.alert('Succès', 'Daret créée !');
      navigation.goBack();
    } catch (e) { console.error(e); }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <ScrollView style={styles.scrollView}>
        <View style={[styles.createHeader, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <X size={24} color={COLORS.primary} />
          </TouchableOpacity>
          <Text style={[styles.createTitle, { color: theme.text }]}>🆕 Créer une Daret</Text>
          <View style={{ width: 24 }} />
        </View>

        {step === 1 && (
          <View style={styles.formContainer}>
            <Text style={[styles.stepTitle, { color: theme.text }]}>Étape 1 - Informations</Text>
            
            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Nom</Text>
              <TextInput
                style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
                placeholder="Ex: Daret Famille"
                value={daretName}
                onChangeText={setDaretName}
                placeholderTextColor={theme.subText}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Montant (DH)</Text>
              <TextInput
                style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
                placeholder="Ex: 500"
                value={monthlyAmount}
                onChangeText={setMonthlyAmount}
                keyboardType="numeric"
                placeholderTextColor={theme.subText}
              />
            </View>

            <TouchableOpacity
              style={[styles.btn, styles.btnPrimary, (daretName && monthlyAmount) ? {} : { opacity: 0.5 }]}
              onPress={() => setStep(2)}
              disabled={!daretName || !monthlyAmount}
            >
              <Text style={styles.btnText}>Suivant</Text>
              <ArrowRight size={18} color="#fff" style={{ marginLeft: 8 }} />
            </TouchableOpacity>
          </View>
        )}

        {step === 2 && (
          <View style={styles.formContainer}>
            <Text style={[styles.stepTitle, { color: theme.text }]}>Étape 2 - Membres</Text>
            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Nom du membre</Text>
              <View style={styles.inputWithBtn}>
                <TextInput
                  style={[styles.input, styles.inputFlex, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
                  placeholder="Ex: Ahmed"
                  value={memberName}
                  onChangeText={setMemberName}
                  placeholderTextColor={theme.subText}
                />
                <TouchableOpacity style={[styles.addMemberBtn, !memberName && { opacity: 0.5 }]} onPress={handleAddMember} disabled={!memberName}>
                  <Plus size={20} color="#fff" />
                </TouchableOpacity>
              </View>
            </View>

            {members.length > 0 && (
              <View style={[styles.membersList, { backgroundColor: theme.card }]}>
                {members.map((member, idx) => (
                  <View key={member.id} style={[styles.memberItem, { backgroundColor: theme.bg }]}>
                    <Text style={[styles.memberItemText, { color: theme.text }]}>#{idx + 1} {member.name}</Text>
                    <TouchableOpacity onPress={() => handleRemoveMember(member.id)}>
                      <X size={18} color="#dc2626" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.stepButtonsRow}>
              <TouchableOpacity style={[styles.btn, styles.btnSecondary]} onPress={() => setStep(1)}>
                <Text style={styles.btnTextSecondary}>Retour</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={handleCreateDaret}>
                <Text style={styles.btnText}>Créer</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  // HEADER AJUSTÉ
  header: {
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 20 : 60, // MARGE HAUTE CORRIGÉE
    paddingHorizontal: 20,
    paddingBottom: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 26, fontWeight: 'bold' },
  addBtn: { 
      backgroundColor: COLORS.primary, 
      width: 45, height: 45, 
      borderRadius: 12, 
      justifyContent: 'center', alignItems: 'center',
      shadowColor: COLORS.primary, shadowOpacity: 0.3, shadowOffset: {width:0, height:4}, elevation: 5
  },

  // FILTRES
  filterContainer: {
      flexDirection: 'row',
      paddingHorizontal: 20,
      marginBottom: 15,
      gap: 10
  },
  filterBtn: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      borderWidth: 1,
  },
  filterText: { fontSize: 13 },

  // LISTE
  listContent: { paddingHorizontal: 20, paddingBottom: 40 },
  
  // DESIGN CARTE
  card: {
      borderRadius: 16,
      marginBottom: 15,
      flexDirection: 'row',
      overflow: 'hidden', // Pour la ligne de statut
      // Ombres
      shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 2,
  },
  statusLine: { width: 5, height: '100%' },
  cardContent: { flex: 1, padding: 15 },
  
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 15 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
  cardAmount: { fontSize: 14, fontWeight: 'bold' },
  
  statusBadge: { padding: 6, borderRadius: 20 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },

  cardStats: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  statLabel: { fontSize: 11, marginBottom: 2 },
  statValue: { fontSize: 15, fontWeight: 'bold' },

  miniBtn: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },

  nextSection: { 
      padding: 10, 
      borderRadius: 8, 
      flexDirection: 'row', 
      justifyContent: 'space-between', 
      alignItems: 'center' 
  },
  nextText: { fontSize: 13 },

  // EMPTY STATE
  emptyContainer: { alignItems: 'center', marginTop: 50, paddingHorizontal: 40 },
  emptyIcon: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  emptyTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  emptySubtitle: { fontSize: 14, textAlign: 'center', lineHeight: 20 },

  // Create Header Styles
  createHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
  createTitle: { fontSize: 18, fontWeight: '600' },
  formContainer: { padding: 20 },
  stepTitle: { fontSize: 18, fontWeight: '600', marginBottom: 20 },
  formGroup: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '500', marginBottom: 8 },
  input: { borderWidth: 1, borderRadius: 8, padding: 12, fontSize: 14 },
  inputWithBtn: { flexDirection: 'row', alignItems: 'center' },
  inputFlex: { flex: 1, marginRight: 8 },
  addMemberBtn: { backgroundColor: COLORS.primary, padding: 10, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  membersList: { marginBottom: 16, padding: 12, borderRadius: 8 },
  memberItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 8, borderRadius: 6, marginVertical: 4 },
  memberItemText: { fontSize: 13, fontWeight: '500' },
  btn: { paddingVertical: 12, borderRadius: 8, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  btnPrimary: { backgroundColor: COLORS.primary, flex: 1 },
  btnSecondary: { backgroundColor: '#e5e7eb', flex: 1, marginRight: 8 },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  btnTextSecondary: { color: '#000', fontWeight: '600', fontSize: 15 },
  stepButtonsRow: { flexDirection: 'row', marginTop: 24 },
});