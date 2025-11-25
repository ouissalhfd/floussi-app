import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ArrowUpCircle } from 'lucide-react-native';
import { CATEGORIES, COLORS } from '../constants/theme';

export default function TransactionItem({ item, theme, onLongPress }) {
  const isIncome = item.type === 'income';
  const cat = CATEGORIES.find(c => c.id === item.category) || CATEGORIES[0];
  const Icon = isIncome ? ArrowUpCircle : cat.icon;

  return (
    <TouchableOpacity onLongPress={onLongPress} style={[styles.card, { backgroundColor: theme.card }]}>
      <View style={[styles.iconBox, { backgroundColor: isIncome ? '#d1fae5' : cat.bg }]}>
        <Icon size={20} color={isIncome ? COLORS.success : cat.color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.title, { color: theme.text }]}>{item.title}</Text>
        <Text style={{ fontSize: 12, color: theme.subText }}>{item.date} • {isIncome ? 'Revenu' : cat.name}</Text>
      </View>
      <Text style={{ fontWeight: 'bold', fontSize: 16, color: isIncome ? COLORS.success : theme.text }}>
        {isIncome ? '+' : '-'}{item.amount} DH
      </Text>
    </TouchableOpacity>
  );
}
const styles = StyleSheet.create({
  card: { flexDirection: 'row', padding: 15, borderRadius: 16, marginBottom: 10, alignItems: 'center', elevation: 2 },
  iconBox: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 15 },
  title: { fontWeight: 'bold', fontSize: 14, marginBottom: 2 }
});