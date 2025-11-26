import { AlertCircle, Calendar, TrendingUp, Users } from 'lucide-react-native';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../constants/theme';

/**
 * Carte affichant un résumé d'une Daret
 */
export const DaretCard = ({ daret, onPress, stats }) => {
  const isOverdue = daret.nextDueDate && new Date(daret.nextDueDate) < new Date();
  const totalMonthlyPool = daret.monthlyAmount * daret.members.length;

  return (
    <TouchableOpacity onPress={onPress} style={styles.card} activeOpacity={0.8}>
      <View style={styles.header}>
        <View style={styles.titleSection}>
          <Text style={styles.title}>{daret.name}</Text>
          <View style={[styles.statusBadge, { backgroundColor: daret.status === 'active' ? '#d1fae5' : '#fee2e2' }]}>
            <Text style={[styles.statusText, { color: daret.status === 'active' ? '#065f46' : '#991b1b' }]}>
              {daret.status === 'active' ? '🟢 Actif' : '⏸️ Pausé'}
            </Text>
          </View>
        </View>
        <Users size={24} color={COLORS.primary} />
      </View>

      <View style={styles.infosRow}>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Montant/mois</Text>
          <Text style={styles.infoValue}>{daret.monthlyAmount} DH</Text>
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Pot mensuel</Text>
          <Text style={styles.infoValue}>{totalMonthlyPool} DH</Text>
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Membres</Text>
          <Text style={styles.infoValue}>{daret.members.length}</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.footerLeft}>
          <TrendingUp size={16} color={COLORS.primary} />
          <Text style={styles.footerText}>
            Tours complétés: {daret.roundHistory.length}/{daret.totalCycles}
          </Text>
        </View>
        {isOverdue && (
          <View style={styles.overdueAlert}>
            <AlertCircle size={14} color="#dc2626" />
            <Text style={styles.overdueText}>En retard</Text>
          </View>
        )}
      </View>

      {daret.members.length > 0 && (
        <View style={styles.currentRecipient}>
          <Text style={styles.recLabel}>Prochain bénéficiaire:</Text>
          <Text style={styles.recName}>{daret.members[daret.currentRoundIndex]?.name}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

/**
 * Affiche la liste des membres avec leur statut de contribution
 */
export const DaretMemberList = ({ members, round, onMemberPress }) => {
  return (
    <View style={styles.memberListContainer}>
      <Text style={styles.sectionTitle}>👥 Membres ({members.length})</Text>
      {members.map((member, idx) => {
        const contribution = round?.contributions.find(c => c.memberId === member.id);
        const isPaid = contribution?.paid;

        return (
          <TouchableOpacity
            key={member.id}
            style={[styles.memberRow, isPaid && styles.memberRowPaid]}
            onPress={() => onMemberPress?.(member, round)}
          >
            <View style={styles.memberInfo}>
              <Text style={styles.memberName}>
                #{idx + 1} {member.name}
              </Text>
              <Text style={styles.memberStatus}>
                {isPaid ? '✅ Payé' : '⏳ En attente'}
              </Text>
            </View>
            <View style={styles.memberAmount}>
              <Text style={[styles.amount, { color: isPaid ? COLORS.primary : '#666' }]}>
                {contribution?.amount || 0} DH
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

/**
 * Timeline d'un tour (round)
 */
export const DaretRoundTimeline = ({ round, recipientName }) => {
  const plannedDate = new Date(round.plannedDate);
  const receivedDate = round.receivedDate ? new Date(round.receivedDate) : null;
  const daysDifference = receivedDate 
    ? Math.floor((receivedDate - plannedDate) / (1000 * 60 * 60 * 24))
    : null;

  const isLate = daysDifference && daysDifference > 0;

  return (
    <View style={styles.roundTimeline}>
      <View style={styles.timelineHeader}>
        <Text style={styles.roundTitle}>Tour #{round.roundNumber}</Text>
        <Text style={styles.totalAmount}>{round.totalAmount} DH</Text>
      </View>

      <View style={styles.timelineContent}>
        <View style={styles.timelineItem}>
          <View style={[styles.timelineMarker, { backgroundColor: COLORS.primary }]} />
          <View style={styles.timelineTextBox}>
            <Text style={styles.timelineDate}>
              Prévu: {plannedDate.toLocaleDateString('fr-FR')}
            </Text>
          </View>
        </View>

        {receivedDate && (
          <View style={styles.timelineItem}>
            <View style={[styles.timelineMarker, { backgroundColor: isLate ? '#dc2626' : COLORS.primary }]} />
            <View style={styles.timelineTextBox}>
              <Text style={styles.timelineDate}>
                Reçu: {receivedDate.toLocaleDateString('fr-FR')}
              </Text>
              {isLate && (
                <Text style={styles.lateText}>
                  ⚠️ {daysDifference} jour(s) de retard
                </Text>
              )}
            </View>
          </View>
        )}

        <View style={styles.recipientBox}>
          <Calendar size={16} color={COLORS.primary} />
          <Text style={styles.recipientText}>
            Bénéficiaire: <Text style={{ fontWeight: 'bold' }}>{recipientName}</Text>
          </Text>
        </View>
      </View>
    </View>
  );
};

/**
 * Résumé des statistiques d'une Daret
 */
export const DaretStatsCard = ({ stats }) => {
  if (!stats) return null;

  return (
    <View style={styles.statsContainer}>
      <Text style={styles.statsTitle}>📊 Statistiques</Text>

      <View style={styles.statsGrid}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Total versé</Text>
          <Text style={styles.statValue}>{stats.totalContributed} DH</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Tours complétés</Text>
          <Text style={styles.statValue}>{stats.totalRoundsCompleted}</Text>
        </View>
      </View>

      <Text style={styles.memberStatsTitle}>Contributions par membre:</Text>
      {Object.entries(stats.memberStats).map(([memberId, memberStat]) => (
        <View key={memberId} style={styles.memberStatRow}>
          <View>
            <Text style={styles.memberStatName}>{memberStat.name}</Text>
            <Text style={styles.memberStatDetail}>
              Versé: {memberStat.totalContributed} DH | Reçu: {memberStat.timesReceived}x
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  // ===== DaretCard =====
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleSection: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '500',
  },
  infosRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  infoBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    backgroundColor: '#f9fafb',
    marginHorizontal: 4,
    borderRadius: 8,
  },
  infoLabel: {
    fontSize: 11,
    color: '#666',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    marginBottom: 8,
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 6,
  },
  overdueAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fee2e2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  overdueText: {
    fontSize: 10,
    color: '#dc2626',
    marginLeft: 4,
    fontWeight: '500',
  },
  currentRecipient: {
    backgroundColor: '#f0fdf4',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
  },
  recLabel: {
    fontSize: 10,
    color: '#666',
  },
  recName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },

  // ===== DaretMemberList =====
  memberListContainer: {
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginHorizontal: 16,
    marginBottom: 12,
    color: '#000',
  },
  memberRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginVertical: 4,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#d1d5db',
  },
  memberRowPaid: {
    backgroundColor: '#f0fdf4',
    borderLeftColor: COLORS.primary,
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#000',
  },
  memberStatus: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  memberAmount: {
    justifyContent: 'center',
  },
  amount: {
    fontSize: 13,
    fontWeight: '600',
  },

  // ===== DaretRoundTimeline =====
  roundTimeline: {
    marginVertical: 12,
    paddingHorizontal: 16,
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  roundTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  totalAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
  },
  timelineContent: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 12,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  timelineMarker: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
    marginTop: 4,
  },
  timelineTextBox: {
    flex: 1,
  },
  timelineDate: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  lateText: {
    fontSize: 11,
    color: '#dc2626',
    marginTop: 4,
    fontWeight: '500',
  },
  recipientBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  recipientText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 8,
  },

  // ===== DaretStatsCard =====
  statsContainer: {
    marginHorizontal: 16,
    marginVertical: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    color: '#000',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#f0fdf4',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
  },
  memberStatsTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginTop: 8,
    marginBottom: 8,
  },
  memberStatRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  memberStatName: {
    fontSize: 12,
    fontWeight: '500',
    color: '#000',
  },
  memberStatDetail: {
    fontSize: 10,
    color: '#666',
    marginTop: 2,
  },
});
