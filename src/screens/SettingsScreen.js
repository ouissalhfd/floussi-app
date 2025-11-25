import React, { useState, useEffect } from 'react';
import { 
  View, Text, ScrollView, Switch, TouchableOpacity, TextInput, StyleSheet, Alert 
} from 'react-native';
// AJOUT DE L'ICÔNE DollarSign
import { 
  FileText, Bell, Globe, Save, Banknote, DollarSign 
} from 'lucide-react-native'; 

import { useTheme } from '../context/ThemeContext';
import { useBudget } from '../context/BudgetContext';
import { COLORS, CATEGORIES } from '../constants/theme';
// ON IMPORTE LA NOUVELLE FONCTION fetchRates
import { generatePDF, scheduleReminder, fetchRates } from '../utils/helpers';

export default function SettingsScreen() {
  const { theme, isDarkMode, toggleTheme } = useTheme();
  const { income, updateMonthlyIncome, categoryLimits, setLimitForCategory, transactions } = useBudget();
  
  const [salaryInput, setSalaryInput] = useState('');
  // États pour les devises
  const [euroRate, setEuroRate] = useState(10.70);
  const [usdRate, setUsdRate] = useState(10.00);

  useEffect(() => {
    if (income) setSalaryInput(income.toString());
    
    // On charge les taux
    fetchRates().then(rates => {
      if(rates) {
        setEuroRate(rates.EUR);
        setUsdRate(rates.USD);
      }
    });
  }, [income]);

  const handleSaveSalary = async () => {
    await updateMonthlyIncome(salaryInput);
    Alert.alert("Succès", "Ton revenu mensuel a été mis à jour ! ✅");
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <Text style={[styles.screenTitle, { color: theme.text }]}>Réglages App</Text>

      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        
        {/* --- CARTE 1 : GÉNÉRAL --- */}
        <View style={[styles.card, { backgroundColor: theme.card }]}>
          
          {/* Mode Sombre */}
          <View style={styles.row}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Text style={{ color: theme.text, fontSize: 16, fontWeight: '500' }}>Mode Sombre</Text>
            </View>
            <Switch 
              value={isDarkMode} 
              onValueChange={toggleTheme}
              trackColor={{ false: '#767577', true: COLORS.primary }}
              thumbColor={'#fff'}
            />
          </View>

          {/* Exporter PDF */}
          <TouchableOpacity style={styles.row} onPress={() => generatePDF(transactions)}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <FileText size={20} color="#22c55e" /> 
              <Text style={{ color: '#22c55e', fontSize: 16, fontWeight: '500' }}>Exporter PDF</Text>
            </View>
          </TouchableOpacity>

          {/* Programmer Rappel */}
          <TouchableOpacity style={styles.row} onPress={scheduleReminder}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Bell size={20} color="#eab308" />
              <Text style={{ color: '#eab308', fontSize: 16, fontWeight: '500' }}>Programmer Rappel</Text>
            </View>
          </TouchableOpacity>

          {/* --- SECTION TAUX DE CHANGE --- */}
          
          {/* Ligne EURO */}
          <View style={styles.row}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Globe size={20} color="#3b82f6" />
              <Text style={{ color: theme.text, fontSize: 16, fontWeight: '500' }}>Taux Euro</Text>
            </View>
            <Text style={{ color: '#3b82f6', fontWeight: 'bold' }}>1€ = {euroRate.toFixed(2)} DH</Text>
          </View>

          {/* Ligne DOLLAR (Nouvelle) */}
          <View style={[styles.row, { borderBottomWidth: 0 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <DollarSign size={20} color="#16a34a" /> 
              <Text style={{ color: theme.text, fontSize: 16, fontWeight: '500' }}>Taux Dollar</Text>
            </View>
            <Text style={{ color: '#16a34a', fontWeight: 'bold' }}>1$ = {usdRate.toFixed(2)} DH</Text>
          </View>

        </View>

        {/* --- CARTE 2 : SALAIRE --- */}
        <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 10 }]}>Mon Revenu</Text>
        <View style={[styles.card, { backgroundColor: theme.card }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <Banknote size={20} color={COLORS.primary} />
            <Text style={{ color: theme.text, fontSize: 16 }}>Revenu Mensuel Fixe</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TextInput
              value={salaryInput}
              onChangeText={setSalaryInput}
              keyboardType="numeric"
              placeholderTextColor={theme.subText}
              style={[styles.input, { flex: 1, backgroundColor: theme.bg, color: theme.text, borderColor: theme.border }]}
            />
            <TouchableOpacity 
              onPress={handleSaveSalary}
              style={{ backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20, borderRadius: 8 }}
            >
              <Save size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* --- CARTE 3 : OBJECTIFS --- */}
        <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 10 }]}>Objectifs de Budget</Text>
        <View style={[styles.card, { backgroundColor: theme.card }]}>
          {CATEGORIES.map((cat, index) => {
            const isLast = index === CATEGORIES.length - 1;
            return (
              <View key={cat.id} style={[styles.row, isLast && { borderBottomWidth: 0 }]}>
                <Text style={{ color: theme.text, fontSize: 16, flex: 1 }}>{cat.name}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <TextInput
                    defaultValue={categoryLimits[cat.id]?.toString()}
                    keyboardType="numeric"
                    onEndEditing={(e) => setLimitForCategory(cat.id, e.nativeEvent.text)}
                    style={{ backgroundColor: theme.bg, color: theme.text, paddingVertical: 5, paddingHorizontal: 10, borderRadius: 6, textAlign: 'right', minWidth: 80, fontWeight: 'bold' }}
                  />
                  <Text style={{ color: theme.subText, fontSize: 14 }}>DH</Text>
                </View>
              </View>
            );
          })}
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 50 },
  screenTitle: { fontSize: 28, fontWeight: 'bold', marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10, marginTop: 20 },
  card: { borderRadius: 16, padding: 15, marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  input: { padding: 12, borderRadius: 8, borderWidth: 1, fontSize: 16, fontWeight: '600' }
});