import { router } from "expo-router";
import {
  Alert,
  FlatList,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "../../context/AuthContext";
import { sauvegarderCommande } from "../../db/database";
import {
  marquerLivree,
  // Alias : database.js exporte aussi une fonction supprimerCommande
  supprimerCommande as supprimerCommandeRedux,
  viderHistorique,
} from "../../redux/commandesSlice";
import { usePanier } from "../../store/panierStore";

// Ouvre Google Maps à la position exacte de la commande
function ouvrirCarte(latitude, longitude) {
  Linking.openURL(`https://www.google.com/maps?q=${latitude},${longitude}`);
}

export default function Commandes() {
  const toutes = useSelector((state) => state.commandes.liste); // lire Redux
  const dispatch = useDispatch(); // écrire dans Redux
  const { user } = useAuth();

  // On garde seulement les commandes de l'utilisateur connecté.
  // Le filtre est fait EN DEHORS du useSelector (sinon nouveau tableau à chaque lecture).
  const mesCommandes = toutes.filter((c) => c.login === user?.login);

  // Exercice 2 : montant total dépensé par l'utilisateur
  let totalDepense = 0;
  for (const c of mesCommandes) {
    totalDepense = totalDepense + c.total;
  }

  // Exercice 3 : remettre les articles d'une commande dans le panier Zustand
  function recommander(commande) {
    const { ajouter } = usePanier.getState();
    for (const a of commande.articles) {
      for (let i = 0; i < a.quantite; i++) {
        ajouter(a); // ajouter() respecte déjà la limite MAX_QUANTITE
      }
    }
    Alert.alert("Recommander", "Les articles ont été remis dans le panier.");
  }

  // Devoir SQLite – Exercice 3 : Redux -> SQLite
  async function enregistrer(commande) {
    // 1. Commande vide : alerte, on n'enregistre rien
    if (!commande.articles || commande.articles.length === 0) {
      Alert.alert("Commande vide", "Cette commande ne contient aucun article.");
      return;
    }

    // 2. Calcul du total : prix × quantité de chaque article
    let total = 0;
    for (const a of commande.articles) {
      total = total + a.prix * a.quantite;
    }
    total = Number(total.toFixed(2));

    try {
      // 3. Enregistrement dans SQLite, AVEC la position de la commande
      await sauvegarderCommande(
        commande.articles,
        total,
        commande.latitude ?? null,
        commande.longitude ?? null,
      );

      // 4. La commande quitte l'état Redux (elle est maintenant en base)
      dispatch(supprimerCommandeRedux(commande.id));

      // 5. Confirmation, puis écran des commandes sauvegardées
      Alert.alert("Commande enregistrée ✅", `Total : ${total.toFixed(2)} DH`, [
        {
          text: "OK",
          onPress: () => router.push("/drawer/commandes-sauvegardees"),
        },
      ]);
    } catch (erreur) {
      Alert.alert("Erreur", "Impossible d'enregistrer : " + erreur.message);
    }
  }

  if (mesCommandes.length === 0) {
    return (
      <View style={styles.vide}>
        <Text style={styles.titre}>Aucune commande pour le moment</Text>
        <Text style={styles.date}>
          {"Passez une commande depuis l'onglet Panier."}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.depense}>
        Total dépensé : {totalDepense.toFixed(2)} DH
      </Text>

      <FlatList
        data={mesCommandes}
        keyExtractor={(c) => String(c.id)}
        renderItem={({ item }) => {
          const estLivree = item.statut === "Livrée";
          const aUnePosition = item.latitude != null && item.longitude != null;
          return (
            <View style={styles.carte}>
              <Text style={styles.titre}>Commande du {item.date}</Text>
              <Text style={estLivree ? styles.livree : styles.enCours}>
                Statut : {item.statut}
              </Text>

              {/* Localisation exacte de la commande */}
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

              {item.articles.map((a) => (
                <Text key={a.id}>
                  • {a.nom} x {a.quantite} = {(a.prix * a.quantite).toFixed(2)}{" "}
                  DH
                </Text>
              ))}

              <Text style={styles.total}>
                Total : {item.total.toFixed(2)} DH
              </Text>

              <View style={styles.actions}>
                {!estLivree && (
                  <Pressable onPress={() => dispatch(marquerLivree(item.id))}>
                    <Text style={styles.action}>Marquer livrée</Text>
                  </Pressable>
                )}
                <Pressable onPress={() => recommander(item)}>
                  <Text style={styles.action}>Recommander</Text>
                </Pressable>
                <Pressable
                  onPress={() => dispatch(supprimerCommandeRedux(item.id))}
                >
                  <Text style={styles.supprimer}>Supprimer</Text>
                </Pressable>
              </View>

              <Pressable
                style={styles.boutonEnregistrer}
                onPress={() => enregistrer(item)}
              >
                <Text style={styles.texteBouton}>Enregistrer la commande</Text>
              </Pressable>
            </View>
          );
        }}
      />

      <Pressable
        style={styles.bouton}
        onPress={() => dispatch(viderHistorique(user?.login))}
      >
        <Text style={styles.texteBouton}>Vider mon historique</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: "#F3F6FA" },
  vide: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },
  depense: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#172B4D",
    marginBottom: 12,
  },
  carte: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 8,
    marginBottom: 12,
    gap: 4,
  },
  titre: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#172B4D",
    marginBottom: 4,
  },
  date: { color: "#475569", marginTop: 6, textAlign: "center" },
  enCours: { color: "#D97706", fontWeight: "bold" },
  livree: { color: "#16A34A", fontWeight: "bold" },
  position: { color: "#1D4ED8", textDecorationLine: "underline" },
  sansPosition: { color: "#475569" },
  total: { fontWeight: "bold", color: "#1D4ED8", marginTop: 6 },
  actions: { flexDirection: "row", gap: 16, marginTop: 8, flexWrap: "wrap" },
  action: { color: "#1D4ED8", fontWeight: "bold" },
  supprimer: { color: "#DC2626" },
  boutonEnregistrer: {
    backgroundColor: "#16A34A",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  bouton: {
    backgroundColor: "#DC2626",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 5,
  },
  texteBouton: { color: "white", fontWeight: "bold", fontSize: 16 },
});