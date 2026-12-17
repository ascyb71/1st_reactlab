# EMSI Catalogue – Sauvegarde locale des commandes (SQLite)

Application Expo (Expo Router) : catalogue, panier (Zustand), historique des commandes (Redux Toolkit) et sauvegarde locale des commandes dans une base **SQLite** (`expo-sqlite`).

## Lancer le projet

```bash
npm install
npx expo start -c
```

Comptes de test : `admin` / `1234`, `emsi` / `2026`.

## Fichiers du devoir

| Fichier | Rôle |
| --- | --- |
| `src/db/database.js` | Ouvre `commandes.db`, `initDB()`, `sauvegarderCommande`, `getCommandes`, `supprimerCommande` (requêtes paramétrées `?`) |
| `src/app/_layout.jsx` | Point de départ de l'app (remplace `App.js`) : appelle `initDB()` |
| `src/app/drawer/commandes.jsx` | « Mes commandes » (lit Redux) : bouton **Enregistrer la commande** (Redux → SQLite) |
| `src/app/drawer/commandes-sauvegardees.jsx` | « Commandes sauvegardées » : lit **uniquement** SQLite, rechargé avec `useFocusEffect` |

## Question de réflexion

**État Redux ou base SQLite ?** L'état Redux est stocké **en mémoire vive** pendant que l'application tourne. Il est très rapide et partagé par tous les écrans, qui se redessinent dès qu'il change. Mais il est **perdu à la fermeture** de l'application. La base SQLite, elle, est un **fichier sur le téléphone** (`commandes.db`) : les données **survivent au redémarrage**. On les lit et on les écrit avec des requêtes SQL (asynchrones) : tables, tri (`ORDER BY`), filtres (`WHERE`), suppression ciblée… Redux sert à l'état de travail de l'interface, SQLite à l'historique durable.

**Quand préférer AsyncStorage ?** Pour de **petites données simples de type clé/valeur** qu'on lit et écrit en entier : préférences (thème, langue), jeton de connexion, dernier écran visité, ou la sauvegarde complète d'un petit état Redux avec `redux-persist`. Dès qu'il y a beaucoup d'enregistrements, des recherches, des tris ou des relations entre données (comme une liste de commandes), SQLite est plus adapté.
