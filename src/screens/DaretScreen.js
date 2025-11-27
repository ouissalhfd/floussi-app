import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, Modal } from 'react-native';
import { useBudget } from '../context/BudgetContext';
import { useTheme } from '../context/ThemeContext';
import { COLORS } from '../constants/theme';
import { Users, Calendar, Banknote, Plus, Trash2, CheckCircle, ArrowRight } from 'lucide-react-native';

export default function DaretScreen({ navigation }) {
  const { theme } = useTheme();
  const { darets, addDaret, deleteDaret } = useBudget();
  
  const [modalVisible, setModalVisible] = useState(false);
  
  // Formulaire
  const [name, setName] = useState('');
  const [amount, setAmount] = useState(''); // Montant par personne
  const [members, setMembers] = useState(''); // Nombre total de personnes
  const [myTurn, setMyTurn] = useState(''); // Ma position (ex: 3)

  const handleCreateDaret = async () => {
    if(!name || !amount || !members || !myTurn) {
      Alert.alert("Erreur", "Remplis tous les champs !");
      return;
    }
    
    const totalPot = parseFloat(amount) * parseInt(members);
    
    await addDaret({
      name,
      amountPerPerson: parseFloat(amount),
      totalMembers: parseInt(members),
      myTurn: parseInt(myTurn),
      totalPot: totalPot,
      startDate: new Date().toISOString(), // Commence aujourd'hui
    });

    setModalVisible(false);
    resetForm();
  };

  const resetForm = () => {
    setName(''); setAmount(''); setMembers(''); setMyTurn('');
  };

  const handleDelete = (id) => {
    Alert.alert("Supprimer", "Arrêter cette Daret ?", [
      { text: "Annuler" },
      { text: "Supprimer", style: 'destructive', onPress: () => deleteDaret(id) }
    ]);
  };

  // Composant Carte Daret
  const DaretCard = ({ item }) => {
    // Calculs simples
    const currentMonth = 1; // Pour l'exemple, on est au mois 1. Idéalement à calculer avec les dates.
    const isMyTurn = item.myTurn === currentMonth;

    return (
      <View style={[styles.card, { backgroundColor: theme.card }]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
          <View>
            <Text style={{ color: theme.text, fontSize: 18, fontWeight: 'bold' }}>{item.name}</Text>
            <Text style={{ color: theme.subText }}>{item.totalMembers} Membres</Text>
          </View>
          <TouchableOpacity onPress={() => handleDelete(item.id)}>
             <Trash2 size={20} color="#ef4444" />
          </TouchableOpacity>
        </View>

        <View style={styles.infoRow}>
          <View style={styles.badge}>
            <Banknote size={16} color={COLORS.primary} />
            <Text style={{ color: COLORS.primary, fontWeight: 'bold' }}>{item.amountPerPerson} DH / mois</Text>
          </View>
          <ArrowRight size={16} color={theme.subText} />
          <View style={[styles.badge, { backgroundColor: '#d1fae5' }]}>
            <Text style={{ color: '#065f46', fontWeight: 'bold' }}>Cagnotte : {item.totalPot} DH</Text>
          </View>
        </View>

        <View style={{ marginTop: 15, padding: 10, backgroundColor: theme.bg, borderRadius: 8 }}>
          <Text style={{ color: theme.text, fontWeight: 'bold', marginBottom: 5 }}>Mon Tour : Mois {item.myTurn}</Text>
          <Text style={{ color: theme.subText, fontSize: 12 }}>
            Tu dois verser {item.amountPerPerson} DH chaque mois.
            Au mois {item.myTurn}, tu recevras {item.totalPot} DH.
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      {/* HEADER */}
      <View style={styles.header}>
         <Text style={[styles.title, { color: theme.text }]}>Mes Darets 🤝</Text>
         <TouchableOpacity onPress={() => setModalVisible(true)} style={styles.addButton}>
            <Plus color="#fff" size={24} />
         </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20 }}>
        {darets.length === 0 ? (
          <Text style={{ textAlign: 'center', color: theme.subText, marginTop: 50 }}>Aucune Daret en cours.</Text>
        ) : (
          darets.map(d => <DaretCard key={d.id} item={d} />)
        )}
      </ScrollView>

      {/* MODAL CRÉATION */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Nouvelle Daret</Text>
            
            <TextInput 
              placeholder="Nom (ex: Daret Famille)" placeholderTextColor={theme.subText}
              style={[styles.input, { color: theme.text, borderColor: theme.border }]}
              value={name} onChangeText={setName}
            />
            
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TextInput 
                placeholder="Mise (ex: 1000)" placeholderTextColor={theme.subText} keyboardType="numeric"
                style={[styles.input, { flex: 1, color: theme.text, borderColor: theme.border }]}
                value={amount} onChangeText={setAmount}
              />
              <TextInput 
                placeholder="Membres (ex: 10)" placeholderTextColor={theme.subText} keyboardType="numeric"
                style={[styles.input, { flex: 1, color: theme.text, borderColor: theme.border }]}
                value={members} onChangeText={setMembers}
              />
            </View>

            <Text style={{ color: theme.subText, marginBottom: 5, marginTop: 10 }}>C'est mon tour quel mois ?</Text>
            <TextInput 
              placeholder="Ex: 3 (Je prends le 3ème mois)" placeholderTextColor={theme.subText} keyboardType="numeric"
              style={[styles.input, { color: theme.text, borderColor: theme.border }]}
              value={myTurn} onChangeText={setMyTurn}
            />

            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 20, gap: 10 }}>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={{ padding: 10 }}>
                <Text style={{ color: theme.subText }}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleCreateDaret} style={{ backgroundColor: COLORS.primary, padding: 10, borderRadius: 8 }}>
                <Text style={{ color: '#fff', fontWeight: 'bold' }}>Créer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { padding: 20, paddingTop: 50, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 28, fontWeight: 'bold' },
  addButton: { backgroundColor: COLORS.primary, width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center' },
  card: { padding: 20, borderRadius: 15, marginBottom: 15, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  infoRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#dcfce7', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  
  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { padding: 20, borderRadius: 20 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  input: { borderWidth: 1, borderRadius: 8, padding: 12, marginBottom: 10, fontSize: 16 }
});