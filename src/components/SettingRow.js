import React from 'react';
import { TouchableOpacity, Text, View, Switch, StyleSheet } from 'react-native';

export default function SettingRow({ label, isSwitch, value, onValueChange, theme, color, onPress }) {
  // Couleur du texte : soit la couleur passée (ex: rouge pour déconnexion), soit le thème par défaut
  const textColor = color || theme.text;

  return (
    <TouchableOpacity 
      onPress={onPress} 
      disabled={isSwitch} // Si c'est un switch, on clique sur le switch, pas la ligne entière
      style={styles.row}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        {/* Si tu veux passer une icône en prop plus tard, tu peux l'afficher ici */}
        <Text style={[styles.label, { color: textColor }]}>{label}</Text>
      </View>

      {isSwitch && (
        <Switch 
          value={value} 
          onValueChange={onValueChange} 
          trackColor={{ false: "#767577", true: theme.primary }}
        />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: 15,
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(0,0,0,0.05)'
  },
  label: { 
    fontWeight: '600', 
    fontSize: 16 
  }
});