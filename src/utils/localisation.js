import * as Location from "expo-location";

// Renvoie { latitude, longitude, precision } ou null si refusé / indisponible
export async function getPosition() {
// 1. Demander la permission à l'utilisateur
const { status } = await Location.requestForegroundPermissionsAsync();
if (status !== "granted") {
return null;
}

// 2. Lire la position GPS la plus précise possible
const pos = await Location.getCurrentPositionAsync({
accuracy: Location.Accuracy.Highest,
});

return {
latitude: pos.coords.latitude,
longitude: pos.coords.longitude,
precision: pos.coords.accuracy, // en mètres
};
}