import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert, Image, StyleSheet, KeyboardAvoidingView, Platform, ScrollView 
} from 'react-native';
// 1. AJOUT : Import de sendPasswordResetEmail
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../config/firebase';
import { useBudget } from '../context/BudgetContext';

export default function AuthScreen() {
  const { refreshUser } = useBudget();
  const [isLogin, setIsLogin] = useState(true);
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // --- FONCTION PRINCIPALE (CONNEXION / INSCRIPTION) ---
  const handleAuth = async () => {
    if (!email || !password || (!isLogin && !name)) {
      Alert.alert("Erreur", "Merci de remplir tous les champs.");
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        // Connexion
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        // Inscription
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });
        await refreshUser();
      }
    } catch (e) {
      // Traduction des erreurs pour faire plus "Pro"
      let msg = e.message;
      if (msg.includes('auth/invalid-email')) msg = "L'email est invalide.";
      if (msg.includes('auth/user-not-found') || msg.includes('auth/wrong-password') || msg.includes('auth/invalid-credential')) {
         msg = "Email ou mot de passe incorrect.";
      }
      if (msg.includes('auth/email-already-in-use')) msg = "Cet email est déjà utilisé.";
      if (msg.includes('auth/weak-password')) msg = "Le mot de passe doit faire 6 caractères minimum.";
      
      Alert.alert("Oups", msg);
    } finally {
      setLoading(false);
    }
  };

  // --- 2. NOUVELLE FONCTION : MOT DE PASSE OUBLIÉ ---
  const handleResetPassword = async () => {
    if (!email) {
      Alert.alert("Information", "Écris d'abord ton adresse email dans le champ 'Email' ci-dessus, puis clique à nouveau sur 'Mot de passe oublié'.");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);
      Alert.alert("Email envoyé ! 🚀", "Vérifie ta boîte de réception (et tes spams) pour créer un nouveau mot de passe.");
    } catch (e) {
      let msg = "Impossible d'envoyer l'email.";
      if (e.message.includes('auth/user-not-found')) msg = "Aucun compte ne correspond à cet email.";
      if (e.message.includes('auth/invalid-email')) msg = "L'adresse email est invalide.";
      Alert.alert("Erreur", msg);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"} 
      style={{ flex: 1 }}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', backgroundColor: '#fff', padding: 20 }}>
        
        <View style={{ alignItems: 'center', marginBottom: 40 }}>
          <Image 
            source={require('../../assets/images/icon.png')} 
            style={{ width: 100, height: 100, borderRadius: 20, marginBottom: 15 }} 
          />
          <Text style={{ fontSize: 32, fontWeight: 'bold', color: '#c1272d' }}>Floussi</Text>
          <Text style={{ fontSize: 16, color: '#006233', fontWeight: '600', marginTop: 5 }}>
            {isLogin ? 'Marhba ! Connecte-toi 👋' : 'Crée ton compte 🇲🇦'}
          </Text>
        </View>

        {!isLogin && (
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Nom complet</Text>
            <TextInput placeholder="Ex: Amine Tazi" value={name} onChangeText={setName} style={styles.input} />
          </View>
        )}

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Email</Text>
          <TextInput 
            placeholder="exemple@email.com" 
            value={email} 
            onChangeText={setEmail} 
            style={styles.input} 
            autoCapitalize="none" 
            keyboardType="email-address" 
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Mot de passe</Text>
          <TextInput 
            placeholder="••••••••" 
            value={password} 
            onChangeText={setPassword} 
            secureTextEntry 
            style={styles.input} 
          />
        </View>

        {/* --- 3. NOUVEAU BOUTON : Affiché seulement si on est en mode Connexion --- */}
        {isLogin && (
          <TouchableOpacity onPress={handleResetPassword} style={{ alignSelf: 'flex-end', marginBottom: 20 }}>
            <Text style={{ color: '#006233', fontWeight: '600', fontSize: 14, textDecorationLine: 'underline' }}>
              Mot de passe oublié ?
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity onPress={handleAuth} style={styles.button}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{isLogin ? 'Se connecter' : "S'inscrire"}</Text>}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setIsLogin(!isLogin)} style={{ marginTop: 20 }}>
          <Text style={{ textAlign: 'center', color: '#666' }}>
            {isLogin ? "Pas encore de compte ? " : "Déjà un compte ? "}
            <Text style={{ color: '#c1272d', fontWeight: 'bold' }}>
              {isLogin ? "Créer un compte" : "Se connecter"}
            </Text>
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  inputContainer: { marginBottom: 15 },
  label: { marginBottom: 5, fontWeight: 'bold', color: '#333' },
  input: { backgroundColor: '#f3f4f6', padding: 15, borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb' },
  button: { backgroundColor: '#006233', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 5, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 3, elevation: 4 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});