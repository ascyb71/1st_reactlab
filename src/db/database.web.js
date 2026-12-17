// Version WEB de la base : le navigateur ne charge pas expo-sqlite.
// Les commandes sont gardées dans le localStorage du navigateur.
// Sur le téléphone, c'est database.js (SQLite) qui est utilisé.

const CLE = "commandes";

function lire() {
try {
return JSON.parse(localStorage.getItem(CLE)) || [];
} catch (e) {
return [];
}
}

function ecrire(liste) {
try {
localStorage.setItem(CLE, JSON.stringify(liste));
} catch (e) {
// stockage indisponible : on ignore
}
}

export function initDB() {
// Rien à créer sur le web
}

export async function sauvegarderCommande(items, total, latitude = null, longitude = null) {
const liste = lire();
const id = liste.length > 0 ? Math.max(...liste.map((c) => c.id)) + 1 : 1;
liste.push({
id,
date: new Date().toISOString(),
total,
contenu: items,
latitude,
longitude,
});
ecrire(liste);
return id;
}

export async function getCommandes() {
return lire().sort((a, b) => b.id - a.id);
}

export async function supprimerCommande(id) {
ecrire(lire().filter((c) => c.id !== id));
}