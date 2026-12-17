import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  FlatList,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { getCommandes, supprimerCommande } from "../../db/database";

// Ouvre Google Maps à la position exacte de la commande
function ouvrirCarte(latitude, longitude) {
  Linking.openURL(`https://www.google.com/maps?q=${latitude},${longitude}`);
}

// Cet écran ne lit PAS Redux : uniquement la base SQLite du téléphone.
export default function CommandesSauvegardees() {
  const [commandes, setCommandes] = useState([]);

  async function charger() {
    try {
      const resultat = await getCommandes();
      setCommandes(resultat);
    } catch (erreur) {
      Alert.alert("Erreur", "Lecture impossible : " + erreur.message);
    }
  }

  // Recharger à CHAQUE affichage de l'écran (pas seulement au premier)
  useFocusEffect(
    useCallback(() => {
      charger();
    }, []),
  );

  async function supprimer(id) {
    await supprimerCommande(id); // DELETE dans SQLite
    charger(); // puis on rafraîchit la liste
  }

  if (commandes.length === 0) {
    return (
      <View style={styles.vide}>
        <Text style={styles.titre}>Aucune commande sauvegardée</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 20 }}
      data={commandes}
      keyExtractor={(c) => String(c.id)}
      renderItem={({ item }) => {
        const aUnePosition = item.latitude != null && item.longitude != null;
        return (
          <View style={styles.carte}>
            <Text style={styles.titre}>Commande n° {item.id}</Text>
            <Text style={styles.date}>
              {/* date ISO stockée en base -> format lisible français */}
              {new Date(item.date).toLocaleString("fr-FR")}
            </Text>

            {/* Localisation exacte de la commande (colonnes latitude/longitude) */}
            {aUnePosition ? (
              <Pressable
                onPress={() => ouvrirCarte(item.latitude, item.longitude)}
              >
                <Text style={styles.position}>
                  📍 {item.latitude.toFixed(6)}, {item.longitude.toFixed(6)}
                  {"  "}(voir sur la carte)
                </Text>
              </Pressable>
            ) : (
              <Text style={styles.sansPosition}>
                📍 Position non disponible
              </Text>
            )}

            {item.contenu.map((a) => (
              <Text key={a.id}>
                • {a.nom} × {a.quantite}
              </Text>
            ))}

            <Text style={styles.total}>Total : {item.total.toFixed(2)} DH</Text>

            <Pressable onPress={() => supprimer(item.id)}>
              <Text style={styles.supprimer}>Supprimer</Text>
            </Pressable>
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: "#F3F6FA" },
  vide: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
    backgroundColor: "#F3F6FA",
  },
  carte: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 8,
    marginBottom: 12,
    gap: 4,
  },
  titre: { fontSize: 16, fontWeight: "bold", color: "#172B4D" },
  date: { color: "#475569", marginBottom: 4 },
  position: { color: "#1D4ED8", textDecorationLine: "underline" },
  sansPosition: { color: "#475569" },
  total: { fontWeight: "bold", color: "#1D4ED8", marginTop: 6 },
  supprimer: { color: "#DC2626", fontWeight: "bold", marginTop: 8 },
});