import { AlertCircle, ArrowRight, Plus, X } from 'lucide-react-native';
import { useState } from 'react';
import {
    Alert,
    FlatList,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { COLORS } from '../constants/theme';
import { useDaret } from '../context/DaretContext';
import { generateId } from '../utils/daretHelpers';

/**
 * 📋 Écran principal affichant toutes les Darets
 */
export const DaretListScreen = ({ navigation }) => {
  const { darets, loading, deleteDaret, pauseDaret, resumeDaret } = useDaret();
  const [filterStatus, setFilterStatus] = useState('all'); // 'all', 'active', 'paused'

  const filtered = filterStatus === 'all'
    ? darets
    : darets.filter(d => d.status === filterStatus);

  const handleDeleteDaret = (daretId, daretName) => {
    Alert.alert(
      'Supprimer cette Daret?',
      `Êtes-vous sûr de vouloir supprimer "${daretName}"? Cette action est irréversible.`,
      [
        { text: 'Annuler', onPress: () => {}, style: 'cancel' },
        {
          text: 'Supprimer',
          onPress: () => deleteDaret(daretId),
          style: 'destructive',
        },
      ]
    );
  };

  const handleToggleDaret = (daret) => {
    if (daret.status === 'active') {
      pauseDaret(daret.id);
    } else {
      resumeDaret(daret.id);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.loadingText}>Chargement des Darets...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* En-tête */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🏦 Mes Darets</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('CreateDaret')}
        >
          <Plus size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Filtres */}
      <View style={styles.filterRow}>
        {['all', 'active', 'paused'].map(status => (
          <TouchableOpacity
            key={status}
            style={[
              styles.filterBtn,
              filterStatus === status && styles.filterBtnActive,
            ]}
            onPress={() => setFilterStatus(status)}
          >
            <Text
              style={[
                styles.filterText,
                filterStatus === status && styles.filterTextActive,
              ]}
            >
              {status === 'all' ? '📊 Toutes' : status === 'active' ? '🟢 Actives' : '⏸️ Pausées'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Liste des Darets ou message vide */}
      {filtered.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>Aucune Daret pour le moment</Text>
          <Text style={styles.emptySubtitle}>
            Créez une nouvelle tontine pour commencer à épargner en groupe!
          </Text>
          <TouchableOpacity
            style={styles.emptyBtn}
            onPress={() => navigation.navigate('CreateDaret')}
          >
            <Plus size={20} color="#fff" />
            <Text style={styles.emptyBtnText}>Créer une Daret</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          renderItem={({ item: daret }) => (
            <DaretListItem
              daret={daret}
              onPress={() => navigation.navigate('DaretDetail', { daretId: daret.id })}
              onDelete={() => handleDeleteDaret(daret.id, daret.name)}
              onToggle={() => handleToggleDaret(daret)}
            />
          )}
          scrollEnabled={false}
          contentContainerStyle={styles.listContainer}
        />
      )}
    </View>
  );
};

/**
 * Composant pour afficher chaque Daret dans la liste
 */
const DaretListItem = ({ daret, onPress, onDelete, onToggle }) => {
  const nextRecipient = daret.members[daret.currentRoundIndex];
  const isOverdue = daret.nextDueDate && new Date(daret.nextDueDate) < new Date();

  return (
    <TouchableOpacity style={styles.listItem} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.listItemContent}>
        <View style={styles.listItemHeader}>
          <Text style={styles.listItemTitle}>{daret.name}</Text>
          <View style={[styles.badge, { backgroundColor: daret.status === 'active' ? '#d1fae5' : '#fee2e2' }]}>
            <Text style={[styles.badgeText, { color: daret.status === 'active' ? '#065f46' : '#991b1b' }]}>
              {daret.status === 'active' ? '🟢' : '⏸️'}
            </Text>
          </View>
        </View>

        <View style={styles.listItemDetails}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Montant</Text>
            <Text style={styles.detailValue}>{daret.monthlyAmount} DH/mois</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Membres</Text>
            <Text style={styles.detailValue}>{daret.members.length}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Tours</Text>
            <Text style={styles.detailValue}>{daret.roundHistory.length}/{daret.totalCycles}</Text>
          </View>
        </View>

        {nextRecipient && (
          <View style={[styles.recipientSection, isOverdue && styles.recipientSectionLate]}>
            <Text style={styles.recipientLabel}>Prochain: {nextRecipient.name}</Text>
            {isOverdue && (
              <View style={styles.overdueIndicator}>
                <AlertCircle size={12} color="#dc2626" />
                <Text style={styles.overdueLabel}>Retard</Text>
              </View>
            )}
          </View>
        )}
      </View>

      <View style={styles.listItemActions}>
        <TouchableOpacity
          style={styles.actionIconBtn}
          onPress={onToggle}
        >
          <Text style={styles.actionText}>{daret.status === 'active' ? '⏸️' : '▶️'}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionIconBtn, styles.deleteBtn]}
          onPress={onDelete}
        >
          <X size={18} color="#dc2626" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

/**
 * 🆕 Écran de création d'une nouvelle Daret
 */
export const CreateDaretScreen = ({ navigation }) => {
  const { createDaret } = useDaret();
  const [step, setStep] = useState(1); // 1: infos, 2: membres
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

  const handleRemoveMember = (memberId) => {
    setMembers(members.filter(m => m.id !== memberId));
  };

  const handleCreateDaret = async () => {
    if (!daretName.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer un nom pour la Daret');
      return;
    }
    if (!monthlyAmount || parseFloat(monthlyAmount) <= 0) {
      Alert.alert('Erreur', 'Veuillez entrer un montant valide');
      return;
    }
    if (members.length < 2) {
      Alert.alert('Erreur', 'Une Daret doit avoir au moins 2 membres');
      return;
    }

    try {
      const newDaret = await createDaret({
        name: daretName.trim(),
        monthlyAmount: parseFloat(monthlyAmount),
        members: members.map(m => ({
          id: m.id || generateId(),
          name: m.name,
          joinedAt: new Date().toISOString(),
          status: 'active',
        })),
      });

      Alert.alert('Succès', 'Daret créée avec succès!');
      navigation.replace('DaretDetail', { daretId: newDaret.id });
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de créer la Daret');
      console.error(error);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* En-tête */}
        <View style={styles.createHeader}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <X size={24} color={COLORS.primary} />
          </TouchableOpacity>
          <Text style={styles.createTitle}>🆕 Créer une Daret</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Étape 1: Infos de base */}
        {step === 1 && (
          <View style={styles.formContainer}>
            <Text style={styles.stepTitle}>Étape 1 - Informations de base</Text>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Nom de la Daret *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Daret de la famille"
                value={daretName}
                onChangeText={setDaretName}
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Montant mensuel par personne (DH) *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: 500"
                value={monthlyAmount}
                onChangeText={setMonthlyAmount}
                keyboardType="numeric"
                placeholderTextColor="#999"
              />
              {monthlyAmount && (
                <Text style={styles.helperText}>
                  💰 Pot mensuel: {parseInt(monthlyAmount) * 2} DH (2 membres) jusqu'à {parseInt(monthlyAmount) * 5} DH (5 membres)
                </Text>
              )}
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

        {/* Étape 2: Ajouter les membres */}
        {step === 2 && (
          <View style={styles.formContainer}>
            <Text style={styles.stepTitle}>Étape 2 - Ajouter les membres</Text>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Nom du membre *</Text>
              <View style={styles.inputWithBtn}>
                <TextInput
                  style={[styles.input, styles.inputFlex]}
                  placeholder="Ex: Ahmed"
                  value={memberName}
                  onChangeText={setMemberName}
                  placeholderTextColor="#999"
                />
                <TouchableOpacity
                  style={[styles.addMemberBtn, !memberName && { opacity: 0.5 }]}
                  onPress={handleAddMember}
                  disabled={!memberName}
                >
                  <Plus size={20} color="#fff" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Liste des membres ajoutés */}
            {members.length > 0 && (
              <View style={styles.membersList}>
                <Text style={styles.membersListTitle}>Membres ajoutés ({members.length}):</Text>
                {members.map((member, idx) => (
                  <View key={member.id} style={styles.memberItem}>
                    <Text style={styles.memberItemText}>#{idx + 1} {member.name}</Text>
                    <TouchableOpacity onPress={() => handleRemoveMember(member.id)}>
                      <X size={18} color="#dc2626" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.stepButtonsRow}>
              <TouchableOpacity
                style={[styles.btn, styles.btnSecondary]}
                onPress={() => setStep(1)}
              >
                <Text style={styles.btnTextSecondary}>Retour</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.btn, styles.btnPrimary, members.length < 2 && { opacity: 0.5 }]}
                onPress={handleCreateDaret}
                disabled={members.length < 2}
              >
                <Text style={styles.btnText}>Créer la Daret</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000',
  },
  addBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  filterBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
    backgroundColor: '#f0f0f0',
  },
  filterBtnActive: {
    backgroundColor: COLORS.primary,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666',
  },
  filterTextActive: {
    color: '#fff',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  emptyBtn: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  emptyBtnText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 8,
  },
  listContainer: {
    paddingVertical: 8,
  },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 8,
    marginHorizontal: 16,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  listItemContent: {
    flex: 1,
  },
  listItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  listItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  listItemDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 10,
    color: '#999',
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '500',
    color: '#000',
  },
  recipientSection: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    backgroundColor: '#f0fdf4',
    borderRadius: 6,
    borderLeftWidth: 2,
    borderLeftColor: COLORS.primary,
  },
  recipientSectionLate: {
    backgroundColor: '#fef2f2',
    borderLeftColor: '#dc2626',
  },
  recipientLabel: {
    fontSize: 11,
    color: '#065f46',
    fontWeight: '500',
  },
  overdueIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  overdueLabel: {
    fontSize: 10,
    color: '#dc2626',
    marginLeft: 4,
    fontWeight: '500',
  },
  listItemActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionIconBtn: {
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: 6,
    marginLeft: 4,
  },
  deleteBtn: {
    backgroundColor: '#fee2e2',
  },
  actionText: {
    fontSize: 16,
  },

  // CreateDaret styles
  scrollView: {
    flex: 1,
  },
  createHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  createTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  formContainer: {
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  stepTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 20,
    color: '#000',
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
    color: '#000',
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#000',
    backgroundColor: '#fff',
  },
  inputWithBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputFlex: {
    flex: 1,
    marginRight: 8,
  },
  addMemberBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  helperText: {
    fontSize: 12,
    color: '#666',
    marginTop: 6,
    fontStyle: 'italic',
  },
  membersList: {
    marginBottom: 16,
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
  },
  membersListTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 10,
    color: '#000',
  },
  memberItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    backgroundColor: '#fff',
    borderRadius: 6,
    marginVertical: 4,
  },
  memberItemText: {
    fontSize: 13,
    color: '#000',
    fontWeight: '500',
  },
  
  btnSecondary: {
    backgroundColor: '#e5e7eb',
    flex: 1,
    marginRight: 8,
  },
  btnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
  },
  btnTextSecondary: {
    color: '#000',
    fontWeight: '600',
    fontSize: 15,
  },
  stepButtonsRow: {
    flexDirection: 'row',
    marginTop: 24,
  },
});
