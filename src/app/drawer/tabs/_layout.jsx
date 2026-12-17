import { Tabs } from "expo-router";
import { Text } from "react-native";
import { usePanier } from "../../../store/panierStore";

export default function TabsLayout() {
  const nombre = usePanier((state) =>
    state.articles.reduce((somme, a) => somme + a.quantite, 0),
  );

  return (
    <Tabs
      screenOptions={{ tabBarActiveTintColor: "#1D4ED8", headerShown: false }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Catalogue",
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>📦</Text>,
        }}
      />
      <Tabs.Screen
        name="clients"
        options={{
          title: "Clients",
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>👥</Text>,
        }}
      />
      <Tabs.Screen
        name="panier"
        options={{
          title: "Panier",
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>🛒</Text>,
          tabBarBadge: nombre > 0 ? nombre : undefined,
        }}
      />
      <Tabs.Screen
        name="profil"
        options={{
          title: "Profil",
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>👤</Text>,
        }}
      />
    </Tabs>
  );
}
