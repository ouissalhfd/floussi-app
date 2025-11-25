import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, Dimensions, StyleSheet, TouchableOpacity } from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import { 
  ChevronLeft, ChevronRight, Calendar, ArrowRightLeft, 
  TrendingUp, TrendingDown, Minus 
} from 'lucide-react-native';
import { useBudget } from '../context/BudgetContext';
import { useTheme } from '../context/ThemeContext';
import { CATEGORIES, COLORS } from '../constants/theme';
import BudgetProgressBar from '../components/BudgetProgressBar';

const MONTHS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

export default function StatsScreen() {
  const { transactions, categoryLimits } = useBudget();
  const { theme } = useTheme();

  // --- ÉTATS ---
  const [dateA, setDateA] = useState(new Date()); // Mois Principal
  const [dateB, setDateB] = useState(new Date(new Date().setMonth(new Date().getMonth() - 1))); // Mois de comparaison (par défaut le mois dernier)
  const [isCompareMode, setIsCompareMode] = useState(false); // Mode Comparaison ON/OFF

  // --- FONCTIONS HELPERS ---
  const changeDate = (isDateA, direction) => {
    const targetDate = isDateA ? dateA : dateB;
    const setTargetDate = isDateA ? setDateA : setDateB;
    
    const newDate = new Date(targetDate);
    newDate.setMonth(targetDate.getMonth() + direction);
    setTargetDate(newDate);
  };

  const formatDate = (date) => `${MONTHS[date.getMonth()]} ${date.getFullYear()}`;

  // Fonction générique pour calculer le total d'un mois donné
  const getTotalForMonth = (date) => {
    return transactions
      .filter(t => {
        if (!t.dateISO) return false;
        const tDate = new Date(t.dateISO);
        return (
          tDate.getMonth() === date.getMonth() &&
          tDate.getFullYear() === date.getFullYear() &&
          t.type === 'expense'
        );
      })
      .reduce((acc, t) => acc + t.amount, 0);
  };

  // --- CALCULS ---
  const totalA = getTotalForMonth(dateA);
  const totalB = getTotalForMonth(dateB);
  
  // Différence (A - B)
  const diff = totalA - totalB; 
  const isSavings = diff < 0; // Si A < B, on a économisé (c'est bien)

  // --- DONNÉES GRAPHIQUE (Pour Date A uniquement) ---
  const chartDataA = useMemo(() => {
    const map = {};
    transactions
      .filter(t => {
        const d = new Date(t.dateISO);
        return d.getMonth() === dateA.getMonth() && d.getFullYear() === dateA.getFullYear() && t.type === 'expense';
      })
      .forEach(t => map[t.category] = (map[t.category] || 0) + t.amount);

    return Object.keys(map).map(k => {
      const cat = CATEGORIES.find(c => c.id === k) || CATEGORIES[0];
      return {
        name: cat.name,
        population: map[k],
        color: cat.color,
        legendFontColor: theme.subText,
        legendFontSize: 12
      };
    }).sort((a, b) => b.population - a.population);
  }, [transactions, dateA, theme]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.bg }}>
      
      {/* --- HEADER --- */}
      <View style={[styles.headerContainer, { backgroundColor: theme.card }]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 10 }}>
            <Text style={[styles.headerTitle, { color: theme.text, marginBottom: 0 }]}>
              {isCompareMode ? "Comparateur" : "Historique"}
            </Text>
            
            {/* BOUTON TOGGLE MODE */}
            <TouchableOpacity 
              onPress={() => setIsCompareMode(!isCompareMode)}
              style={{ backgroundColor: isCompareMode ? COLORS.primary : theme.bg, padding: 8, borderRadius: 10, borderWidth: 1, borderColor: theme.border }}
            >
              <ArrowRightLeft size={20} color={isCompareMode ? '#fff' : theme.text} />
            </TouchableOpacity>
        </View>

        {/* --- SÉLECTEUR 1 (Mois Principal) --- */}
        <MonthSelector 
          date={dateA} 
          onChange={(dir) => changeDate(true, dir)} 
          theme={theme} 
          label={isCompareMode ? "Mois A (Actuel)" : "Mois sélectionné"}
        />

        {/* --- SÉLECTEUR 2 (Visible uniquement en mode Comparaison) --- */}
        {isCompareMode && (
          <View style={{ marginTop: 10, borderTopWidth: 1, borderTopColor: theme.border, paddingTop: 10 }}>
             <MonthSelector 
                date={dateB} 
                onChange={(dir) => changeDate(false, dir)} 
                theme={theme} 
                label="Mois B (Référence)"
                isSecondary
             />
          </View>
        )}

        {/* --- AFFICHAGE TOTAL SIMPLE (Si pas de comparaison) --- */}
        {!isCompareMode && (
            <View style={{ alignItems: 'center', marginTop: 15 }}>
                <Text style={{ color: theme.text, fontSize: 36, fontWeight: '900' }}>
                    {totalA.toLocaleString()} <Text style={{ fontSize: 20, color: COLORS.primary }}>DH</Text>
                </Text>
            </View>
        )}
      </View>

      <View style={{ padding: 20 }}>
          
          {/* --- BLOC COMPARAISON --- */}
          {isCompareMode ? (
            <View style={[styles.compareCard, { backgroundColor: theme.card }]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 }}>
                    <View>
                        <Text style={{ color: theme.subText }}>{formatDate(dateA)}</Text>
                        <Text style={{ fontSize: 22, fontWeight: 'bold', color: theme.text }}>{totalA} DH</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                        <Text style={{ color: theme.subText }}>{formatDate(dateB)}</Text>
                        <Text style={{ fontSize: 22, fontWeight: 'bold', color: theme.text }}>{totalB} DH</Text>
                    </View>
                </View>

                {/* Résultat visuel */}
                <View style={{ backgroundColor: theme.bg, padding: 15, borderRadius: 12, alignItems: 'center' }}>
                    {diff === 0 ? (
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                            <Minus size={24} color={theme.subText} />
                            <Text style={{ color: theme.text, fontWeight: 'bold' }}>Identique</Text>
                        </View>
                    ) : (
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                             {isSavings ? (
                                <TrendingDown size={32} color={COLORS.success} /> 
                             ) : (
                                <TrendingUp size={32} color={COLORS.danger} />
                             )}
                             <View>
                                 <Text style={{ color: theme.subText, fontSize: 12 }}>Différence</Text>
                                 <Text style={{ 
                                     fontSize: 24, 
                                     fontWeight: 'bold', 
                                     color: isSavings ? COLORS.success : COLORS.danger 
                                 }}>
                                    {isSavings ? '-' : '+'}{Math.abs(diff)} DH
                                 </Text>
                             </View>
                        </View>
                    )}
                    <Text style={{ color: theme.subText, marginTop: 5, fontSize: 12, textAlign: 'center' }}>
                        {isSavings 
                          ? `Bravo ! Tu as dépensé moins qu'en ${MONTHS[dateB.getMonth()]}.`
                          : `Attention, tu as dépensé plus qu'en ${MONTHS[dateB.getMonth()]}.`
                        }
                    </Text>
                </View>
            </View>
          ) : (
             /* --- BLOC GRAPHIQUE (Mode Normal) --- */
             <>
               <Text style={[styles.sectionTitle, { color: theme.text }]}>Répartition</Text>
               <View style={[styles.chartCard, { backgroundColor: theme.card }]}>
                 {chartDataA.length > 0 ? (
                       <PieChart 
                         data={chartDataA} 
                         width={Dimensions.get('window').width - 60} 
                         height={220} 
                         chartConfig={{ 
                           color: () => COLORS.primary,
                           labelColor: () => theme.text
                         }} 
                         accessor="population" 
                         backgroundColor="transparent" 
                         paddingLeft="15" 
                         absolute 
                       />
                 ) : (
                   <Text style={{ padding: 40, color: theme.subText, textAlign: 'center' }}>
                     Aucune dépense pour ce mois.
                   </Text>
                 )}
               </View>

               <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 30 }]}>Objectifs vs Réalité</Text>
               {CATEGORIES.map(cat => {
                 const dataItem = chartDataA.find(d => d.name === cat.name);
                 const spent = dataItem ? dataItem.population : 0;
                 const limit = categoryLimits[cat.id] || 0;
                 if (limit === 0 && spent === 0) return null;
                 return (
                   <BudgetProgressBar key={cat.id} categoryName={cat.name} spent={spent} limit={limit} color={cat.color} theme={theme} />
                 );
               })}
             </>
          )}

          <View style={{ height: 50 }} />
      </View>
    </ScrollView>
  );
}

// Petit composant pour éviter de répéter le code du sélecteur
const MonthSelector = ({ date, onChange, theme, label, isSecondary }) => (
    <View style={[styles.monthSelector, isSecondary && { opacity: 0.8 }]}>
       <TouchableOpacity onPress={() => onChange(-1)} style={styles.arrowBtn}>
         <ChevronLeft color={theme.text} size={24} />
       </TouchableOpacity>

       <View style={{ alignItems: 'center' }}>
         <Text style={{ color: theme.subText, fontSize: 10, fontWeight: '600', textTransform: 'uppercase' }}>{label}</Text>
         <Text style={{ color: isSecondary ? theme.text : COLORS.primary, fontSize: 18, fontWeight: 'bold' }}>
            {MONTHS[date.getMonth()]} {date.getFullYear()}
         </Text>
       </View>

       <TouchableOpacity onPress={() => onChange(1)} style={styles.arrowBtn}>
         <ChevronRight color={theme.text} size={24} />
       </TouchableOpacity>
    </View>
);

const styles = StyleSheet.create({
  headerContainer: {
    paddingTop: 50,
    paddingBottom: 25,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
    marginBottom: 10
  },
  headerTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 15 },
  monthSelector: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 30, paddingVertical: 5 },
  arrowBtn: { padding: 8, backgroundColor: 'rgba(0,0,0,0.03)', borderRadius: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  chartCard: { alignItems: 'center', borderRadius: 20, padding: 10, elevation: 2, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 5 },
  compareCard: { padding: 20, borderRadius: 20, elevation: 3 }
});