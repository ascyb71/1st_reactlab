import { useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useDispatch } from "react-redux";
import { useAuth } from "../../../context/AuthContext";
import { ajouterCommande } from "../../../redux/commandesSlice";
import { usePanier } from "../../../store/panierStore";
import { getPosition } from "../../../utils/localisation";

// id unique + date lisible, calculés AVANT le dispatch (jamais dans un reducer)
function horodatage() {
  const maintenant = new Date();
  return {
    id: maintenant.getTime(), // = Date.now()
    date: maintenant.toLocaleString("fr-FR"),
  };
}

export default function Panier() {
  const articles = usePanier((state) => state.articles);
  const ajouter = usePanier((state) => state.ajouter);
  const diminuer = usePanier((state) => state.diminuer);
  const retirer = usePanier((state) => state.retirer);
  const vider = usePanier((state) => state.vider);

  const { user } = useAuth();
  const dispatch = useDispatch();
  const [message, setMessage] = useState("");
  const [enCours, setEnCours] = useState(false); // pendant la recherche GPS

  let total = 0;
  for (const a of articles) {
    total = total + a.prix * a.quantite;
  }

  async function commander() {
    setEnCours(true);

    // 0. Lire la position GPS du téléphone (null si refusé ou erreur)
    let position = null;
    try {
      position = await getPosition();
    } catch (e) {
      position = null;
    }

    // 1. Préparer la commande (id et date calculés ICI, pas dans le reducer)
    const { id, date } = horodatage();
    const commande = {
      id: id,
      date: date,
      login: user?.login,
      articles: articles.map((a) => ({ ...a })), // une copie des articles
      total: Number(total.toFixed(2)),
      statut: "En préparation", // exercice 1
      latitude: position ? position.latitude : null,
      longitude: position ? position.longitude : null,
    };

    // 2. Envoyer l'action au store Redux
    dispatch(ajouterCommande(commande));

    // 3. Comme avant : message + panier vidé (Zustand)
    let texte =
      "Commande validée pour " + user?.nom + " : " + total.toFixed(2) + " DH";
    if (position) {
      texte +=
        "\n📍 " +
        position.latitude.toFixed(6) +
        ", " +
        position.longitude.toFixed(6);
    } else {
      texte += "\n📍 Position non disponible";
    }
    setMessage(texte);
    vider();
    setEnCours(false);
  }

  if (articles.length === 0) {
    return (
      <View style={styles.vide}>
        <Text style={styles.titre}>Votre panier est vide</Text>
        {message !== "" && <Text style={styles.succes}>{message}</Text>}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={articles}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.ligne}>
            <View style={{ flex: 1 }}>
              <Text style={styles.nom}>{item.nom}</Text>
              <Text>
                {item.prix} DH x {item.quantite} ={" "}
                {(item.prix * item.quantite).toFixed(2)} DH
              </Text>
            </View>

            <Pressable
              style={styles.petitBouton}
              onPress={() => diminuer(item.id)}
            >
              <Text style={styles.texteBouton}>-</Text>
            </Pressable>
            <Text style={styles.quantite}>{item.quantite}</Text>
            <Pressable style={styles.petitBouton} onPress={() => ajouter(item)}>
              <Text style={styles.texteBouton}>+</Text>
            </Pressable>
            <Pressable onPress={() => retirer(item.id)}>
              <Text style={styles.supprimer}>Supprimer</Text>
            </Pressable>
          </View>
        )}
      />

      <Text style={styles.total}>Total : {total.toFixed(2)} DH</Text>

      <Pressable
        style={[styles.bouton, enCours && styles.boutonGris]}
        onPress={commander}
        disabled={enCours}
      >
        <Text style={styles.texteBouton}>
          {enCours ? "Localisation en cours..." : "Commander"}
        </Text>
      </Pressable>
      <Pressable style={[styles.bouton, styles.boutonVider]} onPress={vider}>
        <Text style={styles.texteBouton}>Vider le panier</Text>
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
  titre: { fontSize: 20, fontWeight: "bold", color: "#172B4D" },
  succes: { color: "#16A34A", marginTop: 15, textAlign: "center" },
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    gap: 8,
  },
  nom: { fontWeight: "bold", fontSize: 16, color: "#172B4D" },
  petitBouton: {
    backgroundColor: "#1D4ED8",
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  quantite: {
    fontSize: 16,
    fontWeight: "bold",
    minWidth: 20,
    textAlign: "center",
  },
  supprimer: { color: "#DC2626", marginLeft: 6 },
  total: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "right",
    marginVertical: 15,
    color: "#172B4D",
  },
  bouton: {
    backgroundColor: "#1D4ED8",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  boutonGris: { backgroundColor: "#9CA3AF" },
  boutonVider: { backgroundColor: "#DC2626", marginTop: 10 },
  texteBouton: { color: "white", fontWeight: "bold", fontSize: 16 },
});