import React from 'react';
import { View, Text, ScrollView, Alert, TouchableOpacity, StyleSheet } from 'react-native';
import { useBudget } from '../context/BudgetContext';
import { useTheme } from '../context/ThemeContext';
import SummaryHeader from '../components/SummaryHeader';
import TransactionItem from '../components/TransactionItem';
// ✅ IMPORT DES ICÔNES (C'est ici que ça se passe)
import { Users, PiggyBank } from 'lucide-react-native'; 

export default function HomeScreen({ navigation }) {
  const { balance, totalExpenses, transactions, income, deleteTransaction, totalExtraIncome } = useBudget();
  const { theme } = useTheme();

  const handleLongPress = (t) => {
    Alert.alert("Action", `Gérer "${t.title}"`, [
        { text: "Modifier", onPress: () => navigation.navigate('Ajout', { transactionToEdit: t }) },
        { text: "Supprimer", style: "destructive", onPress: () => deleteTransaction(t.id) },
        { text: "Annuler", style: "cancel" }
    ]);
  };

  const totalIncome = income + (totalExtraIncome || 0);

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      {/* Header Cliquable pour aller aux Stats */}
      <TouchableOpacity activeOpacity={0.9} onPress={() => navigation.navigate('Stats')}>
         <SummaryHeader balance={balance} income={totalIncome} expenses={totalExpenses} theme={theme} />
      </TouchableOpacity>
      
      <ScrollView style={{ paddingHorizontal: 20 }}>
        
        {/* --- 👇 C'EST ICI QUE SONT LES BOUTONS MAGIQUES 👇 --- */}
        <View style={{ flexDirection: 'row', gap: 15, marginBottom: 25, marginTop: 5 }}>
            
            {/* Bouton Daret */}
            <TouchableOpacity 
                onPress={() => navigation.navigate('DaretList')}
                style={[styles.toolCard, { backgroundColor: theme.card }]}
            >
                <View style={[styles.iconBg, { backgroundColor: '#dbeafe' }]}>
                    <Users size={24} color="#3b82f6" />
                </View>
                <View>
                    <Text style={[styles.toolTitle, { color: theme.text }]}>Darets</Text>
                    <Text style={{ color: theme.subText, fontSize: 11 }}>Tontines</Text>
                </View>
            </TouchableOpacity>

            {/* Bouton Sando9ti */}
            <TouchableOpacity 
                onPress={() => navigation.navigate('Sando9ti')}
                style={[styles.toolCard, { backgroundColor: theme.card }]}
            >
                <View style={[styles.iconBg, { backgroundColor: '#dcfce7' }]}>
                    <PiggyBank size={24} color="#10b981" />
                </View>
                <View>
                    <Text style={[styles.toolTitle, { color: theme.text }]}>Sando9ti</Text>
                    <Text style={{ color: theme.subText, fontSize: 11 }}>Épargne</Text>
                </View>
            </TouchableOpacity>

        </View>
        {/* ------------------------------------------------------- */}

        <Text style={{ fontSize: 18, fontWeight: 'bold', color: theme.text, marginBottom: 15 }}>Opérations Récentes</Text>
        
        {transactions.length === 0 && (
          <Text style={{ textAlign: 'center', color: theme.subText, marginTop: 20 }}>Rien à afficher.</Text>
        )}
        
        {transactions.map((t) => (
          <TransactionItem key={t.id} item={t} theme={theme} onLongPress={() => handleLongPress(t)} />
        ))}
        
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
    toolCard: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        borderRadius: 16,
        gap: 12,
        // Ombre légère
        shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 2
    },
    iconBg: {
        width: 45, height: 45, borderRadius: 12, justifyContent: 'center', alignItems: 'center'
    },
    toolTitle: {
        fontWeight: 'bold', fontSize: 15
    }
});