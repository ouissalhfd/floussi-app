import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, Dimensions, StyleSheet, TouchableOpacity } from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import { 
  ChevronLeft, ChevronRight, ArrowRightLeft, 
  TrendingUp, TrendingDown, Minus 
} from 'lucide-react-native';
import { useBudget } from '../context/BudgetContext';
import { useTheme } from '../context/ThemeContext';
import { COLORS } from '../constants/theme';
import BudgetProgressBar from '../components/BudgetProgressBar';

const MONTHS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const screenWidth = Dimensions.get("window").width;

export default function StatsScreen() {
  const { transactions, categoryLimits, allCategories } = useBudget();
  const { theme } = useTheme();

  const [dateA, setDateA] = useState(new Date());
  const [dateB, setDateB] = useState(new Date(new Date().setMonth(new Date().getMonth() - 1)));
  const [isCompareMode, setIsCompareMode] = useState(false);

  const changeDate = (isDateA, direction) => {
    const targetDate = isDateA ? dateA : dateB;
    const setTargetDate = isDateA ? setDateA : setDateB;
    const newDate = new Date(targetDate);
    newDate.setMonth(targetDate.getMonth() + direction);
    setTargetDate(newDate);
  };

  const formatDate = (date) => `${MONTHS[date.getMonth()]} ${date.getFullYear()}`;

  // --- CALCUL INTELLIGENT (NET) ---
  const getSpendingMap = (date) => {
    const map = {};
    const targetMonth = date.getMonth();
    const targetYear = date.getFullYear();

    transactions.forEach(t => {
      let d = new Date(t.date || t.dateISO || new Date());
      if (isNaN(d.getTime())) d = new Date();

      // On filtre par date
      if (d.getMonth() === targetMonth && d.getFullYear() === targetYear) {
        
        // CAS 1 : DÉPENSE (Classique)
        if (t.type === 'expense') {
            map[t.category] = (map[t.category] || 0) + parseFloat(t.amount);
        }
        
        // CAS 2 : RETRAIT D'ÉPARGNE (Revenu) -> On doit le soustraire du graphique des dépenses
        // Pour que le graphique montre la "Dépense Nette" en épargne
        else if (t.type === 'income' && (t.category === 'epargne' || t.category === 'daret')) {
            map[t.category] = (map[t.category] || 0) - parseFloat(t.amount);
        }
      }
    });

    // Nettoyage : Si une catégorie est négative (plus de retraits que de dépôts), on la met à 0 pour ne pas casser le graphique
    Object.keys(map).forEach(key => {
        if (map[key] < 0) map[key] = 0;
    });

    return map;
  };

  const spendingMapA = useMemo(() => getSpendingMap(dateA), [transactions, dateA]);
  const spendingMapB = useMemo(() => getSpendingMap(dateB), [transactions, dateB]);

  const totalA = Object.values(spendingMapA).reduce((a, b) => a + b, 0);
  const totalB = Object.values(spendingMapB).reduce((a, b) => a + b, 0);
  const diff = totalA - totalB;
  const isSavings = diff < 0;

  const chartData = useMemo(() => {
    return Object.keys(spendingMapA).map(catId => {
      // On ignore les catégories à 0 ou négatives pour le graphique
      if (spendingMapA[catId] <= 0) return null;

      let cat = allCategories.find(c => c.id === catId);
      
      if (catId === 'epargne') cat = { name: 'Sando9ti', color: '#10b981' };
      if (catId === 'daret') cat = { name: 'Daret', color: '#0891b2' };

      const finalName = cat ? cat.name : 'Autre';
      const finalColor = cat ? cat.color : '#9ca3af';

      return {
        name: finalName,
        population: spendingMapA[catId],
        color: finalColor,
        legendFontColor: theme.subText,
        legendFontSize: 12
      };
    }).filter(item => item !== null).sort((a, b) => b.population - a.population);
  }, [spendingMapA, allCategories, theme]);

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      
      <View style={[styles.headerContainer, { backgroundColor: theme.card }]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 10 }}>
            <Text style={[styles.headerTitle, { color: theme.text }]}>
              {isCompareMode ? "Comparateur" : "Historique"}
            </Text>
            <TouchableOpacity 
              onPress={() => setIsCompareMode(!isCompareMode)}
              style={{ backgroundColor: isCompareMode ? COLORS.primary : theme.bg, padding: 8, borderRadius: 10, borderWidth: 1, borderColor: theme.border }}
            >
              <ArrowRightLeft size={20} color={isCompareMode ? '#fff' : theme.text} />
            </TouchableOpacity>
        </View>

        <MonthSelector date={dateA} onChange={(dir) => changeDate(true, dir)} theme={theme} label={isCompareMode ? "Mois A (Actuel)" : "Mois sélectionné"} />

        {isCompareMode && (
          <View style={{ marginTop: 10, borderTopWidth: 1, borderTopColor: theme.border, paddingTop: 10 }}>
             <MonthSelector date={dateB} onChange={(dir) => changeDate(false, dir)} theme={theme} label="Mois B (Référence)" isSecondary />
          </View>
        )}

        {!isCompareMode && (
            <View style={{ alignItems: 'center', marginTop: 15 }}>
                <Text style={{ color: theme.text, fontSize: 36, fontWeight: '900' }}>
                    {totalA.toLocaleString()} <Text style={{ fontSize: 20, color: COLORS.primary }}>DH</Text>
                </Text>
            </View>
        )}
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 50 }}>
          
          {isCompareMode ? (
            <View style={[styles.compareCard, { backgroundColor: theme.card }]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 }}>
                    <View><Text style={{ color: theme.subText }}>{formatDate(dateA)}</Text><Text style={{ fontSize: 22, fontWeight: 'bold', color: theme.text }}>{totalA} DH</Text></View>
                    <View style={{ alignItems: 'flex-end' }}><Text style={{ color: theme.subText }}>{formatDate(dateB)}</Text><Text style={{ fontSize: 22, fontWeight: 'bold', color: theme.text }}>{totalB} DH</Text></View>
                </View>
                <View style={{ backgroundColor: theme.bg, padding: 15, borderRadius: 12, alignItems: 'center' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                         {diff === 0 ? <Minus size={24} color={theme.subText} /> : isSavings ? <TrendingDown size={32} color={COLORS.success} /> : <TrendingUp size={32} color={COLORS.danger} />}
                         <View>
                             <Text style={{ color: theme.subText, fontSize: 12 }}>Différence</Text>
                             <Text style={{ fontSize: 24, fontWeight: 'bold', color: isSavings || diff===0 ? COLORS.success : COLORS.danger }}>{isSavings ? '-' : '+'}{Math.abs(diff)} DH</Text>
                         </View>
                    </View>
                </View>
            </View>
          ) : (
              <>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>Répartition (Net)</Text>
                <View style={[styles.chartCard, { backgroundColor: theme.card }]}>
                  {chartData.length > 0 ? (
                        <PieChart 
                          data={chartData} 
                          width={screenWidth - 60} 
                          height={220} 
                          chartConfig={{ color: () => COLORS.primary }} 
                          accessor="population" 
                          backgroundColor="transparent" 
                          paddingLeft="15" 
                          absolute 
                        />
                  ) : (
                    <Text style={{ padding: 40, color: theme.subText, textAlign: 'center' }}>Aucune dépense nette ce mois-ci.</Text>
                  )}
                </View>

                <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 30 }]}>Objectifs vs Réalité</Text>
                
                {allCategories.map(cat => {
                   const spent = spendingMapA[cat.id] || 0;
                   const limit = categoryLimits[cat.id] || cat.defaultLimit || 0;
                   
                   return (
                     <BudgetProgressBar 
                        key={cat.id} 
                        categoryName={cat.name} 
                        spent={spent} 
                        limit={limit} 
                        color={cat.color} 
                        theme={theme} 
                     />
                   );
                })}
              </>
          )}
      </ScrollView>
    </View>
  );
}

const MonthSelector = ({ date, onChange, theme, label, isSecondary }) => (
    <View style={[styles.monthSelector, isSecondary && { opacity: 0.8 }]}>
       <TouchableOpacity onPress={() => onChange(-1)} style={styles.arrowBtn}><ChevronLeft color={theme.text} size={24} /></TouchableOpacity>
       <View style={{ alignItems: 'center' }}>
         <Text style={{ color: theme.subText, fontSize: 10, fontWeight: '600', textTransform: 'uppercase' }}>{label}</Text>
         <Text style={{ color: isSecondary ? theme.text : COLORS.primary, fontSize: 18, fontWeight: 'bold' }}>{MONTHS[date.getMonth()]} {date.getFullYear()}</Text>
       </View>
       <TouchableOpacity onPress={() => onChange(1)} style={styles.arrowBtn}><ChevronRight color={theme.text} size={24} /></TouchableOpacity>
    </View>
);

const styles = StyleSheet.create({
  headerContainer: { paddingTop: 50, paddingBottom: 25, borderBottomLeftRadius: 30, borderBottomRightRadius: 30, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 5, marginBottom: 10 },
  headerTitle: { fontSize: 22, fontWeight: 'bold' },
  monthSelector: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 30, paddingVertical: 5 },
  arrowBtn: { padding: 8, backgroundColor: 'rgba(0,0,0,0.03)', borderRadius: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  chartCard: { alignItems: 'center', borderRadius: 20, padding: 10, elevation: 2, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 5 },
  compareCard: { padding: 20, borderRadius: 20, elevation: 3 }
});