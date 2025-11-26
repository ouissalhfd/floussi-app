import {
    Calendar,
    CheckCircle,
    ChevronLeft,
    Plus,
    TrendingUp,
    Users
} from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import {
    DaretRoundTimeline,
    DaretStatsCard
} from '../components/DaretComponents';
import { COLORS } from '../constants/theme';
import { useDaret } from '../context/DaretContext';

/**
 * 📊 Écran de détails d'une Daret
 */
export const DaretDetailScreen = ({ route, navigation }) => {
  const { daretId } = route.params;
  const {
    getDaretById,
    addMemberToDaret,
    removeMemberFromDaret,
    completeDaretRound,
    getDaretStats,
    pauseDaret,
    resumeDaret,
  } = useDaret();

  const [daret, setDaret] = useState(null);
  const [stats, setStats] = useState(null);
  const [showAddMember, setShowAddMember] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');

  // Charger les données de la Daret
  useEffect(() => {
    const loadDaretDetails = () => {
      const daretData = getDaretById(daretId);
      if (daretData) {
        setDaret(daretData);
        setStats(getDaretStats(daretId));
      }
    };

    loadDaretDetails();
    const interval = setInterval(loadDaretDetails, 2000); // Rafraîchir toutes les 2s
    return () => clearInterval(interval);
  }, [daretId]);

  if (!daret) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  const handleCompleteRound = () => {
    const recipient = daret.members[daret.currentRoundIndex];
    Alert.alert(
      'Confirmer le paiement',
      `Marquer le tour comme reçu par ${recipient?.name}?\n\nMontant: ${recipient ? daret.monthlyAmount * daret.members.length : 0} DH`,
      [
        { text: 'Annuler', onPress: () => {}, style: 'cancel' },
        {
          text: 'Confirmer',
          onPress: () => {
            completeDaretRound(daretId);
            Alert.alert('✅ Succès', `Tour complété pour ${recipient?.name}`);
          },
        },
      ]
    );
  };

  const handleAddMember = () => {
    if (!newMemberName.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer un nom');
      return;
    }
    addMemberToDaret(daretId, { name: newMemberName });
    setNewMemberName('');
    setShowAddMember(false);
    Alert.alert('✅ Succès', 'Membre ajouté à la Daret');
  };

  const handleRemoveMember = (memberId, memberName) => {
    Alert.alert(
      'Supprimer ce membre?',
      `Êtes-vous sûr de vouloir retirer ${memberName}?`,
      [
        { text: 'Annuler', onPress: () => {}, style: 'cancel' },
        {
          text: 'Supprimer',
          onPress: () => removeMemberFromDaret(daretId, memberId),
          style: 'destructive',
        },
      ]
    );
  };

  const isOverdue = daret.nextDueDate && new Date(daret.nextDueDate) < new Date();
  const totalMonthlyPool = daret.monthlyAmount * daret.members.length;
  const currentRecipient = daret.members[daret.currentRoundIndex];
  const nextRound = daret.roundHistory.length + 1;

  return (
    <View style={styles.container}>
      {/* En-tête */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ChevronLeft size={24} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{daret.name}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Statut actuel */}
        <View style={styles.statusSection}>
          <View style={[styles.statusCard, isOverdue && styles.statusCardOverdue]}>
            <View style={styles.statusContent}>
              <View>
                <Text style={styles.statusLabel}>
                  {isOverdue ? '⚠️ EN RETARD' : '🟢 SUR SCHEDULE'}
                </Text>
                <Text style={styles.statusDate}>
                  Prochain: {new Date(daret.nextDueDate).toLocaleDateString('fr-FR')}
                </Text>
              </View>
              <View style={styles.statusValue}>
                <Text style={styles.statusAmount}>{daret.monthlyAmount}</Text>
                <Text style={styles.statusAmountUnit}>DH/mois</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Résumé rapide */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryBox}>
            <TrendingUp size={20} color={COLORS.primary} />
            <Text style={styles.summaryLabel}>Pot mensuel</Text>
            <Text style={styles.summaryValue}>{totalMonthlyPool} DH</Text>
          </View>
          <View style={styles.summaryBox}>
            <Calendar size={20} color={COLORS.primary} />
            <Text style={styles.summaryLabel}>Tours</Text>
            <Text style={styles.summaryValue}>{daret.roundHistory.length}/{daret.totalCycles}</Text>
          </View>
          <View style={styles.summaryBox}>
            <Users size={20} color={COLORS.primary} />
            <Text style={styles.summaryLabel}>Membres</Text>
            <Text style={styles.summaryValue}>{daret.members.length}</Text>
          </View>
        </View>

        {/* Bénéficiaire actuel & Action */}
        {currentRecipient && (
          <View style={styles.currentRecipientSection}>
            <View style={styles.recipientCard}>
              <Text style={styles.recipientTitle}>Tour #{nextRound} - Bénéficiaire actuel</Text>
              <Text style={styles.recipientName}>{currentRecipient.name}</Text>
              <Text style={styles.recipientAmount}>
                Recevra: {totalMonthlyPool} DH
              </Text>
              <TouchableOpacity
                style={[styles.completeBtn, daret.status !== 'active' && { opacity: 0.5 }]}
                onPress={handleCompleteRound}
                disabled={daret.status !== 'active'}
              >
                <CheckCircle size={20} color="#fff" />
                <Text style={styles.completeBtnText}>Marquer comme reçu</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Statistiques */}
        {stats && <DaretStatsCard stats={stats} />}

        {/* Liste des membres */}
        <View style={styles.membersSection}>
          <View style={styles.membersSectionHeader}>
            <Text style={styles.membersSectionTitle}>👥 Membres de la Daret</Text>
            <TouchableOpacity
              style={styles.addMemberIconBtn}
              onPress={() => setShowAddMember(true)}
            >
              <Plus size={20} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={styles.membersList}>
            {daret.members.map((member, idx) => (
              <TouchableOpacity
                key={member.id}
                style={styles.memberRow}
                onPress={() => handleRemoveMember(member.id, member.name)}
              >
                <View style={styles.memberRowLeft}>
                  <View style={styles.memberIndex}>
                    <Text style={styles.memberIndexText}>{idx + 1}</Text>
                  </View>
                  <View>
                    <Text style={styles.memberName}>{member.name}</Text>
                    <Text style={styles.memberJoinedAt}>
                      Depuis: {new Date(member.joinedAt).toLocaleDateString('fr-FR')}
                    </Text>
                  </View>
                </View>
                <View style={styles.memberAmount}>
                  <Text style={styles.amountText}>{daret.monthlyAmount} DH</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Historique des tours */}
        {daret.roundHistory.length > 0 && (
          <View style={styles.historySection}>
            <Text style={styles.historyTitle}>📜 Historique des tours</Text>
            {daret.roundHistory.map(round => (
              <DaretRoundTimeline
                key={round.roundNumber}
                round={round}
                recipientName={round.recipientName}
              />
            ))}
          </View>
        )}

        {/* Actions supplémentaires */}
        <View style={styles.actionsSection}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => daret.status === 'active' ? pauseDaret(daretId) : resumeDaret(daretId)}
          >
            <Text style={styles.actionBtnText}>
              {daret.status === 'active' ? '⏸️ Pauser' : '▶️ Reprendre'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* Modal : Ajouter un membre */}
      <Modal
        visible={showAddMember}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAddMember(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Ajouter un membre</Text>
            <View style={styles.modalInput}>
              {/* TextInput non implémenté ici, dépend de React Native */}
              <Text style={{ color: '#666' }}>Fonctionnalité à intégrer</Text>
            </View>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalBtn}
                onPress={() => setShowAddMember(false)}
              >
                <Text style={styles.modalBtnText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnPrimary]}
                onPress={handleAddMember}
              >
                <Text style={styles.modalBtnTextPrimary}>Ajouter</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  scrollView: {
    flex: 1,
  },
  statusSection: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  statusCard: {
    backgroundColor: '#f0fdf4',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  statusCardOverdue: {
    backgroundColor: '#fef2f2',
    borderLeftColor: '#dc2626',
  },
  statusContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 4,
  },
  statusCardOverdue: {},
  statusDate: {
    fontSize: 13,
    color: '#666',
  },
  statusValue: {
    alignItems: 'flex-end',
  },
  statusAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.primary,
  },
  statusAmountUnit: {
    fontSize: 11,
    color: '#666',
  },
  summaryRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginVertical: 12,
    justifyContent: 'space-between',
  },
  summaryBox: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  summaryLabel: {
    fontSize: 10,
    color: '#666',
    marginTop: 6,
    marginBottom: 2,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  currentRecipientSection: {
    paddingHorizontal: 16,
    marginVertical: 12,
  },
  recipientCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  recipientTitle: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  recipientName: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 8,
  },
  recipientAmount: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    fontWeight: '500',
  },
  completeBtn: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  completeBtnText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 8,
    fontSize: 15,
  },
  membersSection: {
    marginVertical: 12,
  },
  membersSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  membersSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  addMemberIconBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  membersList: {
    paddingHorizontal: 16,
  },
  memberRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginVertical: 4,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
  },
  memberRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  memberIndex: {
    backgroundColor: COLORS.primary,
    borderRadius: 50,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  memberIndexText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  memberName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#000',
  },
  memberJoinedAt: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
  memberAmount: {
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },
  historySection: {
    marginVertical: 12,
    paddingHorizontal: 16,
  },
  historyTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
    color: '#000',
  },
  actionsSection: {
    paddingHorizontal: 16,
    marginVertical: 16,
  },
  actionBtn: {
    backgroundColor: '#f0f0f0',
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '80%',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
    color: '#000',
  },
  modalInput: {
    marginBottom: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    marginHorizontal: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBtnPrimary: {
    backgroundColor: COLORS.primary,
  },
  modalBtnText: {
    fontWeight: '600',
    color: '#000',
  },
  modalBtnTextPrimary: {
    fontWeight: '600',
    color: '#fff',
  },
});
