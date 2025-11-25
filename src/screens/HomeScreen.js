import React from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { useBudget } from '../context/BudgetContext';
import { useTheme } from '../context/ThemeContext';
import SummaryHeader from '../components/SummaryHeader';
import TransactionItem from '../components/TransactionItem';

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
      <SummaryHeader balance={balance} income={totalIncome} expenses={totalExpenses} theme={theme} />
      <ScrollView style={{ padding: 20 }}>
        <Text style={{ fontSize: 18, fontWeight: 'bold', color: theme.text, marginBottom: 15 }}>Opérations Récentes</Text>
        {transactions.length === 0 && <Text style={{ textAlign: 'center', color: theme.subText }}>Rien à afficher.</Text>}
        {transactions.map((t) => (
          <TransactionItem key={t.id} item={t} theme={theme} onLongPress={() => handleLongPress(t)} />
        ))}
        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}