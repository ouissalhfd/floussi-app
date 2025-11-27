import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useBudget } from '../context/BudgetContext';
import { ArrowUpCircle, ArrowDownCircle, HelpCircle, PiggyBank } from 'lucide-react-native';

export default function TransactionItem({ item, theme, onLongPress }) {
  const { allCategories } = useBudget();

  // On cherche la catégorie correspondante
  const categoryDef = allCategories.find(c => c.id === item.category);

  // --- 1. GESTION DES ICÔNES ---
  let IconComponent = categoryDef?.icon || HelpCircle;
  let iconColor = categoryDef?.color || theme.text;
  let iconBg = categoryDef?.bg || theme.bg;
  let categoryName = categoryDef?.name || 'Autre';

  if (item.category === 'daret') {
    categoryName = 'Daret';
    if (item.type === 'expense') {
      IconComponent = ArrowDownCircle;
      iconColor = '#ef4444';
      iconBg = '#fee2e2';
    } else {
      IconComponent = ArrowUpCircle;
      iconColor = '#10b981';
      iconBg = '#d1fae5';
    }
  }
  else if (item.category === 'epargne') {
    categoryName = 'Sando9ti';
    IconComponent = PiggyBank;
    iconColor = '#f97316';
    iconBg = '#ffedd5';
  }
  else if (item.type === 'income' && !categoryDef) {
    categoryName = 'Revenu';
    IconComponent = ArrowUpCircle;
    iconColor = '#10b981';
    iconBg = '#d1fae5';
  }

  // --- 2. GESTION DE LA DATE (FORMAT FIXE : JJ/MM/AAAA) ---
  
  // A. On récupère la date brute
  let dateObj = new Date(item.date || item.dateISO);

  // B. Si la date est invalide, on prend la date d'aujourd'hui
  if (isNaN(dateObj.getTime())) {
    dateObj = new Date();
  }

  // C. On formate manuellement pour avoir toujours : 27/11/2025
  const day = String(dateObj.getDate()).padStart(2, '0');
  const month = String(dateObj.getMonth() + 1).padStart(2, '0'); // Les mois commencent à 0
  const year = dateObj.getFullYear();
  
  const displayDate = `${day}/${month}/${year}`;

  return (
    <TouchableOpacity 
      onLongPress={onLongPress}
      style={[styles.container, { backgroundColor: theme.card }]}
      activeOpacity={0.7}
    >
      <View style={[styles.iconContainer, { backgroundColor: iconBg }]}>
        <IconComponent size={24} color={iconColor} />
      </View>

      <View style={styles.content}>
        <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={[styles.date, { color: theme.subText }]}>
          {displayDate} • {categoryName}
        </Text>
      </View>

      <Text 
        style={[
          styles.amount, 
          { color: item.type === 'expense' ? theme.text : '#10b981' } 
        ]}
      >
        {item.type === 'expense' ? '-' : '+'}{item.amount} DH
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    marginBottom: 10,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  iconContainer: {
    width: 45,
    height: 45,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  content: {
    flex: 1,
    marginRight: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  date: {
    fontSize: 12,
  },
  amount: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});