import { Alert, Platform } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as Notifications from 'expo-notifications'; 

// --- 1. GÉNÉRER PDF (On garde uniquement ça) ---
export const generatePDF = async (transactions) => {
  if (!transactions || transactions.length === 0) {
    Alert.alert("Erreur", "Aucune transaction à exporter !");
    return;
  }

  try {
    // Création des lignes du tableau
    const rows = transactions.map(t => `
      <tr>
        <td>${t.dateISO ? new Date(t.dateISO).toLocaleDateString() : '-'}</td>
        <td>${t.category}</td>
        <td>${t.title || ''}</td>
        <td style="color: ${t.type === 'expense' ? 'red' : 'green'}">
          ${t.type === 'expense' ? '-' : '+'}${t.amount} DH
        </td>
      </tr>
    `).join('');

    // Création du HTML complet
    const html = `
      <html>
        <head>
          <style>
            body { font-family: Helvetica, sans-serif; padding: 20px; }
            h1 { color: #006233; text-align: center; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background-color: #006233; color: white; padding: 10px; text-align: left; }
            td { border-bottom: 1px solid #ddd; padding: 10px; }
          </style>
        </head>
        <body>
          <h1>Rapport Floussi 🇲🇦</h1>
          <table>
            <tr><th>Date</th><th>Catégorie</th><th>Titre</th><th>Montant</th></tr>
            ${rows}
          </table>
        </body>
      </html>
    `;

    // Génération et Partage
    const { uri } = await Print.printToFileAsync({ html });
    await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });

  } catch (error) {
    console.error(error);
    Alert.alert("Erreur PDF", error.message);
  }
};

// --- 2. AUTRES FONCTIONS ---

// TAUX DE CHANGE (EUR + USD) 
export const fetchRates = async () => {
  try {
    // On lance les deux demandes en parallèle pour aller vite
    const [resEur, resUsd] = await Promise.all([
      fetch('https://api.frankfurter.app/latest?from=EUR&to=MAD'),
      fetch('https://api.frankfurter.app/latest?from=USD&to=MAD')
    ]);

    const dataEur = await resEur.json();
    const dataUsd = await resUsd.json();

    return {
      EUR: dataEur.rates.MAD,
      USD: dataUsd.rates.MAD
    };

  } catch (error) {
    console.log("Erreur API Taux :", error);
    // Valeurs par défaut si pas d'internet
    return { EUR: 10.70, USD: 10.00 }; 
  }
};

export const scheduleReminder = async () => {
  try {
    // 1. Demander la permission
    const { status } = await Notifications.requestPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert("Permission refusée", "Tu dois autoriser les notifications dans les réglages de ton téléphone pour recevoir le rappel.");
      return;
    }

    // 2. Annuler les anciens rappels (pour éviter les doublons)
    await Notifications.cancelAllScheduledNotificationsAsync();

    // 3. Programmer le nouveau rappel (Chaque jour à 20h00)
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "🔔 Floussi - Bilan du jour",
        body: "As-tu pensé à noter tes dépenses aujourd'hui ? 💸",
        sound: true,
      },
      trigger: {
        hour: 20,   // 20h (8 PM)
        minute: 0,
        repeats: true, // Se répète tous les jours
      },
    });

    Alert.alert("Succès", "Rappel programmé ! Tu recevras une notification chaque soir à 20h00. 🕗");

  } catch (error) {
    console.log(error);
    Alert.alert("Erreur", "Impossible de programmer le rappel.");
  }
};