import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useSelector } from "react-redux";
import { useAuth } from "../../../context/AuthContext";

export default function Profil() {
  const { user, logout } = useAuth();
  // Le sélecteur renvoie un nombre (.length) : filtrer dedans est sans risque
  const nbCommandes = useSelector(
    (state) =>
      state.commandes.liste.filter((c) => c.login === user?.login).length,
  );

  const [nom, setNom] = useState(user?.nom);
  const [email, setEmail] = useState(user?.login + "@emsi.ma");

  return (
    <View style={styles.container}>
      <Text style={styles.titre}>Mon profil</Text>
      <Text style={styles.label}>Connecté en tant que : {user?.login}</Text>
      <Text style={styles.label}>Commandes passées : {nbCommandes}</Text>

      <Text style={styles.label}>Nom</Text>
      <TextInput style={styles.input} value={nom} onChangeText={setNom} />

      <Text style={styles.label}>Email</Text>
      <TextInput
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
      />

      <Pressable style={styles.bouton}>
        <Text style={styles.texteBouton}>Enregistrer</Text>
      </Pressable>

      <Pressable
        style={[styles.bouton, styles.boutonDeconnexion]}
        onPress={logout}
      >
        <Text style={styles.texteBouton}>Se déconnecter</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#F3F6FA" },
  titre: { fontSize: 24, fontWeight: "bold", marginBottom: 15 },
  label: { fontSize: 16, marginBottom: 6 },
  input: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
  },
  bouton: {
    backgroundColor: "#1D4ED8",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  boutonDeconnexion: { backgroundColor: "#DC2626", marginTop: 12 },
  texteBouton: { color: "white", fontWeight: "bold", fontSize: 16 },
});
