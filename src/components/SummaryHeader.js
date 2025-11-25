import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AlertTriangle, ArrowUpCircle, ArrowDownCircle } from 'lucide-react-native';
import { COLORS } from '../constants/theme';
import { useBudget } from '../context/BudgetContext';

export default function SummaryHeader({ balance, income, expenses, theme }) {
  const { user } = useBudget();
  const isOverBudget = balance < 0;
  
  // Récupération du prénom
  const userName = user?.displayName ? user.displayName.split(' ')[0] : 'Amine';

  return (
    <View style={styles.container}>
      <LinearGradient
        // Couleurs : Vert Marocain (Normal) ou Noir (Alerte)
        colors={isOverBudget ? ['#1f2937', '#000000'] : ['#006233', '#004d25']}
        style={styles.headerGradient}
      >
        {/* Motif de fond subtil */}
        <View style={styles.patternOverlay} />

        <View style={styles.headerContent}>
          
          {/* --- Ligne de Salutation (Petite taille comme Screen 2) --- */}
          <View style={styles.topRow}>
             <View>
               <Text style={styles.salamText}>Salam,</Text>
               <Text style={styles.nameText}>{userName} 👋</Text>
             </View>
             
             {isOverBudget && (
               <View style={styles.alertBadge}>
                 <AlertTriangle size={14} color="#ef4444" />
                 <Text style={styles.alertText}>Alerte !</Text>
               </View>
             )}
          </View>

          {/* --- Solde Restant (Petite taille comme Screen 2) --- */}
          <View style={styles.balanceContainer}>
            <Text style={styles.balanceLabel}>Solde Restant</Text>
            <Text style={styles.balanceAmount}>
              {balance.toLocaleString()} 
              {/* DH EN BLANC */}
              <Text style={styles.currency}> DH</Text>
            </Text>
          </View>

          {/* --- Statistiques (Entrées / Sorties) --- */}
          <View style={styles.statsRow}>
             <View style={styles.statCard}>
                <View style={[styles.iconCircle, { backgroundColor: 'rgba(255, 255, 255, 0.15)' }]}>
                  <ArrowUpCircle size={20} color="#fff" />
                </View>
                <View>
                  <Text style={styles.statLabel}>Entrées</Text>
                  <Text style={styles.statValue}>{income}</Text>
                </View>
             </View>

             <View style={styles.statCard}>
                <View style={[styles.iconCircle, { backgroundColor: 'rgba(255, 255, 255, 0.15)' }]}>
                  <ArrowDownCircle size={20} color="#fff" />
                </View>
                <View>
                  <Text style={styles.statLabel}>Sorties</Text>
                  <Text style={styles.statValue}>{expenses}</Text>
                </View>
             </View>
          </View>

        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
    shadowColor: "#006233",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 10,
  },
  headerGradient: {
    paddingTop: 50, // Espace standard en haut
    paddingBottom: 25, // Espace standard en bas
    borderBottomLeftRadius: 35,
    borderBottomRightRadius: 35,
    overflow: 'hidden',
  },
  patternOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.1,
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 35,
    borderStyle: 'dashed'
  },
  headerContent: { paddingHorizontal: 20 },
  
  topRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'flex-start', 
    marginBottom: 15 
  },
  
  // --- TAILLES RÉDUITES (Style Screen 2) ---
  salamText: { 
    color: 'rgba(255,255,255,0.9)', 
    fontSize: 16, // Petit et discret
    fontWeight: '400' 
  },
  nameText: { 
    color: '#ffffff', 
    fontSize: 28, // Taille moyenne, pas énorme
    fontWeight: '800', 
    letterSpacing: 0.5 
  },
  
  alertBadge: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#fff', 
    paddingHorizontal: 10, 
    paddingVertical: 4, 
    borderRadius: 15, 
    gap: 4, 
    marginTop: 5 
  },
  alertText: { color: '#ef4444', fontSize: 10, fontWeight: 'bold' },
  
  balanceContainer: { alignItems: 'center', marginBottom: 25 },
  balanceLabel: { 
    color: 'rgba(255,255,255,0.8)', 
    fontSize: 12, // Petit label
    textTransform: 'uppercase', 
    letterSpacing: 1.5, 
    marginBottom: 2 
  },
  balanceAmount: { 
    color: '#ffffff', 
    fontSize: 40, // Taille moyenne (était 48), plus élégant
    fontWeight: '900', 
    textShadowColor: 'rgba(0, 0, 0, 0.2)', 
    textShadowOffset: { width: 0, height: 2 }, 
    textShadowRadius: 4 
  },
  currency: { 
    fontSize: 20, 
    fontWeight: '800', 
    color: '#ffffff', // ⚪️ DH EN BLANC
  },
  
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  statCard: { 
    flex: 1, 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: 'rgba(0, 0, 0, 0.2)', 
    padding: 10, 
    borderRadius: 16, 
    borderWidth: 1, 
    borderColor: 'rgba(255, 255, 255, 0.1)' 
  },
  iconCircle: { 
    width: 36, 
    height: 36, 
    borderRadius: 18, 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginRight: 10 
  },
  statLabel: { 
    color: 'rgba(255,255,255,0.7)', 
    fontSize: 9, 
    fontWeight: '600', 
    textTransform: 'uppercase' 
  },
  statValue: { 
    color: '#ffffff', 
    fontSize: 14, 
    fontWeight: 'bold' 
  }
});