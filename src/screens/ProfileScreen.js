import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, StyleSheet, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker'; 
import { updateProfile, updatePassword, signOut } from 'firebase/auth';
import { auth } from '../config/firebase';
import { useTheme } from '../context/ThemeContext';
import { useBudget } from '../context/BudgetContext';
import { COLORS } from '../constants/theme';
import { User, Lock, LogOut, Trash2, Check, Camera } from 'lucide-react-native';

export default function ProfileScreen() {
  const { theme } = useTheme();
  const { user, resetAllData } = useBudget();
  
  const [newName, setNewName] = useState(user?.displayName || '');
  const [newPass, setNewPass] = useState('');
  const [profileImage, setProfileImage] = useState(null);

  // --- CHARGER L'IMAGE ---
  useEffect(() => {
    const loadImage = async () => {
      if (user) {
        const savedImage = await AsyncStorage.getItem(`profile_pic_${user.uid}`);
        if (savedImage) setProfileImage(savedImage);
      }
    };
    loadImage();
  }, [user]);

  // --- 1. CHOISIR UNE PHOTO ---
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Oups', 'Il faut la permission pour accéder à tes photos !');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      const newUri = result.assets[0].uri;
      setProfileImage(newUri);
      if (user) {
        await AsyncStorage.setItem(`profile_pic_${user.uid}`, newUri);
      }
    }
  };

  // --- 2. SUPPRIMER LA PHOTO (Nouveau) ---
  const removeImage = async () => {
    setProfileImage(null); // On remet l'affichage à null
    if (user) {
      await AsyncStorage.removeItem(`profile_pic_${user.uid}`); // On supprime du téléphone
    }
  };

  // --- 3. GÉRER LE CLIC (Menu) ---
  const handleImageAction = () => {
    if (!profileImage) {
      // Si pas d'image, on ouvre direct la galerie
      pickImage();
    } else {
      // Si image existe, on demande quoi faire
      Alert.alert(
        "Photo de profil",
        "Que veux-tu faire ?",
        [
          { text: "Annuler", style: "cancel" },
          { text: "Supprimer la photo", style: "destructive", onPress: removeImage },
          { text: "Changer la photo", onPress: pickImage }
        ]
      );
    }
  };

  // Mettre à jour le Nom
  const handleUpdateName = async () => {
    if (!newName.trim()) return;
    try {
      await updateProfile(auth.currentUser, { displayName: newName });
      Alert.alert("Succès", "Nom mis à jour !");
    } catch (e) { Alert.alert("Erreur", e.message); }
  };

  // Mettre à jour le Mot de passe
  const handleUpdatePass = async () => {
    if (newPass.length < 6) {
      Alert.alert("Erreur", "Le mot de passe doit faire 6 caractères min.");
      return;
    }
    try {
      await updatePassword(auth.currentUser, newPass);
      setNewPass('');
      Alert.alert("Succès", "Mot de passe changé !");
    } catch (e) { Alert.alert("Erreur", "Reconnecte-toi pour changer le mot de passe par sécurité."); }
  };

  const handleReset = () => {
    Alert.alert(
      "Attention !",
      "Tu vas effacer toutes tes dépenses et recommencer à zéro. Sûr ?",
      [
        { text: "Annuler", style: "cancel" },
        { text: "Oui, tout effacer", style: "destructive", onPress: resetAllData }
      ]
    );
  };

  const initials = user?.displayName 
    ? user.displayName.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)
    : 'MO';

  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.bg, padding: 20 }}>
      
      {/* --- EN-TÊTE PROFIL --- */}
      <View style={{ alignItems: 'center', marginTop: 40, marginBottom: 30 }}>
        
        {/* On appelle maintenant handleImageAction au lieu de pickImage */}
        <TouchableOpacity onPress={handleImageAction} style={styles.imageWrapper}>
          {profileImage ? (
            <Image source={{ uri: profileImage }} style={styles.profileImage} />
          ) : (
            <View style={styles.avatarContainer}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
          )}

          <View style={styles.cameraBadge}>
            <Camera size={14} color="#fff" />
          </View>
        </TouchableOpacity>

        <Text style={[styles.nameTitle, { color: theme.text }]}>{user?.displayName || 'Utilisateur'}</Text>
        <Text style={{ color: theme.subText }}>{user?.email}</Text>
      </View>

      {/* --- INFOS --- */}
      <Text style={[styles.sectionTitle, { color: theme.text }]}>Mes Informations</Text>
      <View style={[styles.card, { backgroundColor: theme.card }]}>
        <View style={styles.inputRow}>
          <User size={20} color={COLORS.primary} style={{ marginRight: 10 }} />
          <TextInput 
            value={newName}
            onChangeText={setNewName}
            placeholder="Nom complet"
            placeholderTextColor={theme.subText}
            style={[styles.input, { color: theme.text }]}
          />
          <TouchableOpacity onPress={handleUpdateName} style={styles.iconBtn}>
            <Check size={20} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* --- SÉCURITÉ --- */}
      <Text style={[styles.sectionTitle, { color: theme.text }]}>Sécurité</Text>
      <View style={[styles.card, { backgroundColor: theme.card }]}>
        <View style={styles.inputRow}>
          <Lock size={20} color={COLORS.primary} style={{ marginRight: 10 }} />
          <TextInput 
            value={newPass}
            onChangeText={setNewPass}
            placeholder="Nouveau mot de passe"
            secureTextEntry
            placeholderTextColor={theme.subText}
            style={[styles.input, { color: theme.text }]}
          />
          <TouchableOpacity onPress={handleUpdatePass} style={styles.iconBtn}>
            <Check size={20} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* --- DANGER --- */}
      <Text style={[styles.sectionTitle, { color: COLORS.secondary }]}>Zone de Danger</Text>
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: COLORS.secondary, borderWidth: 1 }]}>
        <TouchableOpacity onPress={handleReset} style={styles.rowBtn}>
          <Trash2 size={20} color={COLORS.secondary} />
          <Text style={{ color: COLORS.secondary, fontWeight: 'bold', marginLeft: 10 }}>Réinitialiser toutes mes données</Text>
        </TouchableOpacity>
      </View>

      {/* --- DÉCONNEXION --- */}
      <TouchableOpacity 
        onPress={() => signOut(auth)} 
        style={[styles.logoutBtn, { backgroundColor: theme.card }]}
      >
        <LogOut size={20} color={COLORS.secondary} />
        <Text style={{ color: COLORS.secondary, fontWeight: 'bold', marginLeft: 10 }}>Se déconnecter</Text>
      </TouchableOpacity>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  imageWrapper: { position: 'relative', marginBottom: 15 },
  profileImage: { width: 100, height: 100, borderRadius: 50 },
  cameraBadge: {
    position: 'absolute', bottom: 0, right: 0,
    backgroundColor: '#000', padding: 6, borderRadius: 20,
    borderWidth: 2, borderColor: '#fff'
  },
  avatarContainer: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 5
  },
  avatarText: { color: '#fff', fontSize: 32, fontWeight: 'bold' },
  nameTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 5 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 10, marginTop: 10, marginLeft: 5 },
  card: { borderRadius: 15, padding: 5, marginBottom: 15 },
  inputRow: { flexDirection: 'row', alignItems: 'center', padding: 10 },
  input: { flex: 1, fontSize: 16 },
  iconBtn: { padding: 5 },
  rowBtn: { flexDirection: 'row', alignItems: 'center', padding: 15, justifyContent: 'center' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 15, marginTop: 20 }
});