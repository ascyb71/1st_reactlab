import { router } from "expo-router";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { articles, versProduit } from "../../../data/articles";
import { basculerFavori } from "../../../redux/favorisSlice";
import { MAX_QUANTITE, usePanier } from "../../../store/panierStore";

export default function Catalogue() {
  const ajouter = usePanier((state) => state.ajouter);
  const favoris = useSelector((state) => state.favoris.ids); // Redux (exercice 4)
  const dispatch = useDispatch();

  function ajouterAuPanier(produit) {
    // On lit le panier actuel pour savoir combien on en a déjà
    const ligne = usePanier
      .getState()
      .articles.find((a) => a.id === produit.id);
    const dejaDansPanier = ligne ? ligne.quantite : 0;

    if (dejaDansPanier >= MAX_QUANTITE) {
      Alert.alert(
        "Limite atteinte",
        `Vous avez déjà ${MAX_QUANTITE} × ${produit.nom} dans le panier.`,
      );
      return;
    }

    ajouter(produit);
    Alert.alert(
      "Ajouté au panier ✅",
      `${produit.nom} a été ajouté (${dejaDansPanier + 1}/${MAX_QUANTITE}).`,
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.titre}>Catalogue EMSI</Text>

      {articles.map((item) => {
        const produit = versProduit(item);
        const enRupture = item.stock === 0;
        return (
          <Pressable
            key={String(item.code)}
            onPress={() => router.push(`/details?code=${item.code}`)}
            style={({ pressed }) => [
              styles.carte,
              { opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <View style={styles.entete}>
              <Text style={styles.nom}>{item.nom}</Text>
              {/* Exercice 4 : cœur favori (Redux) */}
              <Pressable
                hitSlop={10}
                onPress={() => dispatch(basculerFavori(produit.id))}
              >
                <Text style={styles.coeur}>
                  {favoris.includes(produit.id) ? "❤️" : "🤍"}
                </Text>
              </Pressable>
            </View>
            <Text>
              {item.famille} — {item.gamme} — Stock : {item.stock}
            </Text>
            <Text style={styles.prix}>{produit.prix} DH</Text>

            <Pressable
              style={[
                styles.boutonAjouter,
                enRupture && styles.boutonDesactive,
              ]}
              disabled={enRupture}
              onPress={() => ajouterAuPanier(produit)}
            >
              <Text style={styles.texteBouton}>
                {enRupture ? "Rupture de stock" : "Ajouter au panier"}
              </Text>
            </Pressable>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F6FA", padding: 15 },
  titre: { fontSize: 25, fontWeight: "bold", marginBottom: 20 },
  carte: {
    backgroundColor: "white",
    padding: 15,
    marginBottom: 12,
    borderRadius: 10,
  },
  entete: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
  },
  nom: { fontSize: 18, fontWeight: "bold", marginBottom: 8, flex: 1 },
  coeur: { fontSize: 22 },
  prix: { fontSize: 16, fontWeight: "bold", color: "#1D4ED8", marginTop: 4 },
  boutonAjouter: {
    backgroundColor: "#1D4ED8",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },
  boutonDesactive: { backgroundColor: "#9CA3AF" },
  texteBouton: { color: "white", fontWeight: "bold" },
});
