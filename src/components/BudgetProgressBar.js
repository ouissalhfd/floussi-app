import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

export default function BudgetProgressBar({ categoryName, spent, limit, color, theme }) {
  // Si pas de limite, on n'affiche rien (ou juste le montant)
  if (!limit || limit === 0) return null;

  // Calcul du pourcentage (max 100% pour ne pas dépasser graphiquement)
  const percent = Math.min((spent / limit) * 100, 100);
  // Est-ce qu'on a dépassé ?
  const isOver = spent > limit;

  return (
    <View style={[styles.container, { backgroundColor: theme.card }]}>
      <View style={styles.row}>
        <Text style={{ color: theme.text, fontWeight: 'bold', fontSize: 14 }}>
          {categoryName}
        </Text>
        <Text style={{ color: isOver ? COLORS.danger : theme.subText, fontSize: 12, fontWeight: '600' }}>
          {spent} / {limit} DH
        </Text>
      </View>
      
      {/* La barre grise (fond) */}
      <View style={styles.track}>
        {/* La barre colorée (remplissage) */}
        <View 
          style={{ 
            width: `${percent}%`, 
            backgroundColor: isOver ? COLORS.danger : color, 
            height: '100%', 
            borderRadius: 4 
          }} 
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
    padding: 12,
    borderRadius: 12,
    // Petite ombre légère
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  track: {
    height: 8,
    backgroundColor: '#f3f4f6', // Gris clair par défaut
    borderRadius: 4,
    overflow: 'hidden'
  }
});