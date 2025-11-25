import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, StyleSheet } from 'react-native';
import { useBudget } from '../context/BudgetContext';
import { useTheme } from '../context/ThemeContext';
import { CATEGORIES, COLORS } from '../constants/theme';
import { ArrowUpCircle, ArrowDownCircle } from 'lucide-react-native';

export default function AddScreen({ navigation, route }) {
  const { addTransaction, updateTransaction, checkBudgetAlert } = useBudget();
  const { theme } = useTheme();
  const tToEdit = route.params?.transactionToEdit;

  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState('');
  const [catId, setCatId] = useState('nourriture');

  useEffect(() => {
    if (tToEdit) {
      setType(tToEdit.type || 'expense');
      setAmount(tToEdit.amount.toString());
      setTitle(tToEdit.title);
      setCatId(tToEdit.category);
      navigation.setOptions({ title: 'Modifier' });
    }
  }, [tToEdit]);

  const handleSave = () => {
    if (!amount || !title) return;
    const numAmount = parseFloat(amount);
    if (type === 'expense') {
      const msg = checkBudgetAlert(catId, numAmount);
      if (msg) Alert.alert("Attention", msg);
    }
    const data = {
      title, amount: numAmount, category: type === 'income' ? 'revenu' : catId, type,
      date: tToEdit ? tToEdit.date : new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }),
      dateISO: tToEdit ? tToEdit.dateISO : new Date().toISOString()
    };
    if (tToEdit) updateTransaction({ ...tToEdit, ...data });
    else addTransaction({ id: Date.now(), ...data });
    navigation.goBack();
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <View style={{ flexDirection: 'row', marginBottom: 30 }}>
           <TouchableOpacity onPress={() => setType('expense')} style={{ flex: 1, flexDirection: 'row', padding: 10, backgroundColor: type === 'expense' ? COLORS.danger : theme.border, justifyContent: 'center', gap: 5, borderTopLeftRadius: 10, borderBottomLeftRadius: 10 }}>
              <ArrowDownCircle size={18} color={type === 'expense' ? '#fff' : theme.subText} /><Text style={{ color: type === 'expense' ? '#fff' : theme.text }}>Dépense</Text>
           </TouchableOpacity>
           <TouchableOpacity onPress={() => setType('income')} style={{ flex: 1, flexDirection: 'row', padding: 10, backgroundColor: type === 'income' ? COLORS.success : theme.border, justifyContent: 'center', gap: 5, borderTopRightRadius: 10, borderBottomRightRadius: 10 }}>
              <ArrowUpCircle size={18} color={type === 'income' ? '#fff' : theme.subText} /><Text style={{ color: type === 'income' ? '#fff' : theme.text }}>Revenu</Text>
           </TouchableOpacity>
        </View>
        <TextInput placeholder="0.00" keyboardType="numeric" value={amount} onChangeText={setAmount} style={{ fontSize: 40, fontWeight: 'bold', textAlign: 'center', color: type === 'income' ? COLORS.success : COLORS.danger, borderBottomWidth: 1, borderColor: '#ccc', marginBottom: 20 }} />
        <TextInput placeholder="Titre" value={title} onChangeText={setTitle} style={{ backgroundColor: theme.card, padding: 15, borderRadius: 10, color: theme.text, marginBottom: 20 }} />
        {type === 'expense' && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              {CATEGORIES.map(cat => (
                  <TouchableOpacity key={cat.id} onPress={() => setCatId(cat.id)} style={{ padding: 10, borderRadius: 20, borderWidth: 1, borderColor: catId === cat.id ? COLORS.primary : theme.border, backgroundColor: catId === cat.id ? COLORS.primary : theme.card }}>
                      <Text style={{ color: catId === cat.id ? '#fff' : theme.subText }}>{cat.name}</Text>
                  </TouchableOpacity>
              ))}
          </View>
        )}
        <View style={{ height: 100 }} />
      </ScrollView>
      <View style={{ position: 'absolute', bottom: 20, left: 20, right: 20 }}>
        <TouchableOpacity onPress={handleSave} style={{ backgroundColor: COLORS.primary, padding: 15, borderRadius: 15, alignItems: 'center' }}>
          <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 18 }}>Valider</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}