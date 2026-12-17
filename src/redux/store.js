import { configureStore } from "@reduxjs/toolkit";
import commandesReducer from "./commandesSlice";
import favorisReducer from "./favorisSlice";

export const store = configureStore({
  reducer: {
    commandes: commandesReducer, // l'état sera lu avec state.commandes
    favoris: favorisReducer, // exercice 4 : state.favoris
  },
});
