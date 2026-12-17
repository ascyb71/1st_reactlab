// Comptes de test (fictifs, uniquement pour le TP)
export const users = [
  { id: 1, nom: "Enseignant", login: "admin", pass: "1234", role: "admin" },
  { id: 2, nom: "Etudiant EMSI", login: "emsi", pass: "2026", role: "etudiant" },
  { id: 3, nom: "Directeur Général", login: "dg", pass: "0000", role: "dg" },
];

// Renvoie l'utilisateur si login/mot de passe corrects, sinon null
export function verifierLogin(login, pass) {
  const trouve = users.find((u) => u.login === login && u.pass === pass);
  return trouve ? trouve : null;
}