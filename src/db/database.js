import * as SQLite from "expo-sqlite";

// Ouvre (ou crée) le fichier commandes.db sur le téléphone.
// Il reste sur l'appareil même quand l'application est fermée.
const db = SQLite.openDatabaseSync("commandes.db");

// Exercice 1 : créer la table si elle n'existe pas encore.
// execSync (synchrone) : la table existe forcément avant la première requête.
export function initDB() {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS commandes (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      date      TEXT,
      total     REAL,
      contenu   TEXT,
      latitude  REAL,
      longitude REAL
    );
  `);

  // Si la table existait déjà sans ces colonnes, on les ajoute
  const colonnes = db
    .getAllSync("PRAGMA table_info(commandes)")
    .map((c) => c.name);
  if (!colonnes.includes("latitude")) {
    db.execSync("ALTER TABLE commandes ADD COLUMN latitude REAL");
  }
  if (!colonnes.includes("longitude")) {
    db.execSync("ALTER TABLE commandes ADD COLUMN longitude REAL");
  }
}

// Insère une commande avec sa position
export async function sauvegarderCommande(
  items,
  total,
  latitude = null,
  longitude = null,
) {
  const resultat = await db.runAsync(
    "INSERT INTO commandes (date, total, contenu, latitude, longitude) VALUES (?, ?, ?, ?, ?)",
    [
      new Date().toISOString(),
      total,
      JSON.stringify(items),
      latitude,
      longitude,
    ],
  );
  return resultat.lastInsertRowId;
}

// Exercice 2 : lire toutes les commandes, la plus récente en premier.
// contenu (texte JSON) -> tableau grâce à JSON.parse.
export async function getCommandes() {
  const lignes = await db.getAllAsync(
    "SELECT * FROM commandes ORDER BY id DESC",
  );
  return lignes.map((ligne) => ({
    ...ligne,
    contenu: JSON.parse(ligne.contenu),
  }));
}

// Exercice 2 : supprimer une commande grâce à son id.
export async function supprimerCommande(id) {
  await db.runAsync("DELETE FROM commandes WHERE id = ?", id);
}