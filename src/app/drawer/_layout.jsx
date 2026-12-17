import { Drawer } from "expo-router/drawer";
import { Pressable, Text } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useAuth } from "../../context/AuthContext";

export default function DrawerLayout() {
  const { user, logout } = useAuth();
  const estDG = user?.role === "dg";

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Drawer
        screenOptions={{
          drawerActiveTintColor: "#1D4ED8",
          headerRight: () => (
            <Pressable onPress={logout} style={{ marginRight: 15 }}>
              <Text style={{ color: "#DC2626", fontWeight: "bold" }}>
                Déconnexion
              </Text>
            </Pressable>
          ),
        }}
      >
        <Drawer.Screen
          name="tabs"
          options={{ title: "Bonjour " + user?.nom, drawerLabel: "Accueil" }}
        />

        <Drawer.Screen
          name="commandes"
          options={{ title: "Mes commandes", drawerLabel: "Mes commandes" }}
        />

        <Drawer.Screen
          name="commandes-sauvegardees"
          options={{
            title: "Commandes sauvegardées",
            drawerLabel: "Commandes sauvegardées",
          }}
        />

        <Drawer.Protected guard={estDG}>
          <Drawer.Screen
            name="ca"
            options={{
              title: "Chiffre d'affaires",
              drawerLabel: "Chiffre d'affaires",
            }}
          />
        </Drawer.Protected>
      </Drawer>
    </GestureHandlerRootView>
  );
}
