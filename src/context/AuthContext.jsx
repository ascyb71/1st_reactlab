import { createContext, useContext, useState } from "react";
import { verifierLogin } from "../data/users";
import { usePanier } from "../store/panierStore";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // null = personne n'est connecté

  function login(identifiant, motDePasse) {
    const trouve = verifierLogin(identifiant, motDePasse);
    if (trouve === null) {
      return false;
    }
    setUser({
      id: trouve.id,
      nom: trouve.nom,
      login: trouve.login,
      role: trouve.role,
    });
    return true;
  }

  function logout() {
    usePanier.getState().vider(); // on vide le panier AVANT de déconnecter
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
