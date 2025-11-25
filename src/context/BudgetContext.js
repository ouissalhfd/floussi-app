import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';
import { CATEGORIES } from '../constants/theme';

const BudgetContext = createContext();

export const BudgetProvider = ({ children }) => {
  const [transactions, setTransactions] = useState([]);
  const [income, setIncome] = useState(20000); // Valeur par défaut
  const [categoryLimits, setCategoryLimits] = useState({});
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialisation des limites par défaut
  const getDefaultLimits = () => {
    const limits = {};
    CATEGORIES.forEach(cat => { if (cat.defaultLimit) limits[cat.id] = cat.defaultLimit; });
    return limits;
  };

  // 1. Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        loadUserData(currentUser.uid);
      } else {
        setTransactions([]);
        setLoading(false);
      }
    });
    return unsubscribe;
  }, []);

  // Fonction pour forcer la mise à jour du profil (Nom)
  const refreshUser = async () => {
    if (auth.currentUser) {
      await auth.currentUser.reload();
      setUser({ ...auth.currentUser });
    }
  };

  // 2. Chargement des données
  const loadUserData = async (userId) => {
    try {
      setLoading(true);
      const [storedTrans, storedInc, storedLim] = await AsyncStorage.multiGet([
        `trans_${userId}`, `inc_${userId}`, `lim_${userId}`
      ]);

      if (storedTrans[1]) setTransactions(JSON.parse(storedTrans[1]));
      
      // Chargement du Salaire sauvegardé
      if (storedInc[1]) setIncome(JSON.parse(storedInc[1]));

      if (storedLim[1]) setCategoryLimits(JSON.parse(storedLim[1]));
      else setCategoryLimits(getDefaultLimits());

    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  // Sauvegarde générique
  const saveData = async (key, value) => {
    if (user) await AsyncStorage.setItem(`${key}_${user.uid}`, JSON.stringify(value));
  };

  // --- 🆕 NOUVELLE FONCTION AJOUTÉE ---
  const updateMonthlyIncome = async (amount) => {
    const value = parseFloat(amount);
    if (!isNaN(value)) {
        setIncome(value);
        await saveData('inc', value);
    }
  };

  // Actions CRUD
  const addTransaction = async (t) => {
    const newT = [t, ...transactions];
    setTransactions(newT);
    await saveData('trans', newT);
  };

  const updateTransaction = async (updatedT) => {
    const newT = transactions.map(t => t.id === updatedT.id ? updatedT : t);
    setTransactions(newT);
    await saveData('trans', newT);
  };

  const deleteTransaction = async (id) => {
    const newT = transactions.filter(t => t.id !== id);
    setTransactions(newT);
    await saveData('trans', newT);
  };

  const setLimitForCategory = async (catId, amount) => {
    const newLimits = { ...categoryLimits, [catId]: parseFloat(amount) };
    setCategoryLimits(newLimits);
    await saveData('lim', newLimits);
  };

  // Alerte Budget
  const checkBudgetAlert = (catId, amountToAdd) => {
    const limit = categoryLimits[catId];
    if (!limit) return null;
    
    const now = new Date();
    const spent = transactions
      .filter(t => t.category === catId && t.type === 'expense')
      .filter(t => {
         const d = new Date(t.dateISO);
         return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((acc, t) => acc + t.amount, 0);

    if (spent + amountToAdd > limit) return `Attention ! Tu dépasses ton objectif de ${limit} DH.`;
    return null;
  };

  // Calculs Mois en cours
  const now = new Date();
  const monthlyData = transactions.filter(t => {
    if (!t.dateISO) return true;
    const d = new Date(t.dateISO);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const totalExpenses = monthlyData.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const totalExtraIncome = monthlyData.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  
  // Calcul du solde
  const balance = (income + totalExtraIncome) - totalExpenses;

  // Reset
  const resetAllData = async () => {
    if (!user) return;
    try {
      setLoading(true);
      setTransactions([]);
      setIncome(20000);
      setCategoryLimits(getDefaultLimits());
      
      const keys = [`trans_${user.uid}`, `inc_${user.uid}`, `lim_${user.uid}`];
      await AsyncStorage.multiRemove(keys);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <BudgetContext.Provider value={{ 
      transactions, addTransaction, updateTransaction, deleteTransaction,
      income, updateMonthlyIncome, // <--- AJOUTÉ ICI AUSSI
      balance, totalExpenses, totalExtraIncome,
      categoryLimits, setLimitForCategory, checkBudgetAlert,
      user, loading, 
      resetAllData,
      refreshUser
    }}>
      {children}
    </BudgetContext.Provider>
  );
};

export const useBudget = () => useContext(BudgetContext);