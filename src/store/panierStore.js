import { create } from "zustand";

// Quantité maximale d'un même article dans le panier
export const MAX_QUANTITE = 10;

// Un article du panier : { id, nom, prix, quantite }
export const usePanier = create((set) => ({
  // 1. L'état : le panier commence vide
  articles: [],

  // Ajouter un produit (ou +1 s'il est déjà dans le panier, sans dépasser 10)
  ajouter: (produit) =>
    set((state) => {
      const existe = state.articles.find((a) => a.id === produit.id);
      if (existe) {
        if (existe.quantite >= MAX_QUANTITE) {
          return state; // limite atteinte : on ne change rien
        }
        return {
          articles: state.articles.map((a) =>
            a.id === produit.id ? { ...a, quantite: a.quantite + 1 } : a,
          ),
        };
      }
      return {
        articles: [
          ...state.articles,
          { id: produit.id, nom: produit.nom, prix: produit.prix, quantite: 1 },
        ],
      };
    }),

  // Enlever 1 (l'article disparaît quand sa quantité arrive à 0)
  diminuer: (id) =>
    set((state) => ({
      articles: state.articles
        .map((a) => (a.id === id ? { ...a, quantite: a.quantite - 1 } : a))
        .filter((a) => a.quantite > 0),
    })),

  // Supprimer complètement un article
  retirer: (id) =>
    set((state) => ({
      articles: state.articles.filter((a) => a.id !== id),
    })),

  // Vider tout le panier
  vider: () => set({ articles: [] }),
}));
