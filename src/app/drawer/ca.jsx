import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../../context/AuthContext";
import { articles } from "../../data/articles";

export default function CA() {
  const { user } = useAuth();

  const parFamille = {};
  articles.forEach((a) => {
    parFamille[a.famille] = (parFamille[a.famille] || 0) + a.prixHT * a.stock;
  });

  const total = Object.values(parFamille).reduce((s, v) => s + v, 0);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.sousTitre}>Réservé au DG — {user?.nom}</Text>

      {Object.keys(parFamille).map((famille) => (
        <View key={famille} style={styles.carte}>
          <Text style={styles.famille}>{famille}</Text>
          <Text>{parFamille[famille].toFixed(2)} MAD</Text>
        </View>
      ))}

      <Text style={styles.total}>Total : {total.toFixed(2)} MAD</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#F3F6FA" },
  sousTitre: { fontSize: 14, color: "#475569", marginBottom: 20 },
  carte: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  famille: { fontWeight: "bold" },
  total: { fontSize: 20, fontWeight: "bold", color: "green", marginTop: 15 },
});
