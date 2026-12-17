import { createSlice } from "@reduxjs/toolkit";

// Exercice 4 : la liste des ids des articles mis en favori
const favorisSlice = createSlice({
  name: "favoris",

  initialState: {
    ids: [],
  },

  reducers: {
    // Ajoute l'id s'il n'y est pas, l'enlève s'il y est déjà (payload = id)
    basculerFavori: (state, action) => {
      if (state.ids.includes(action.payload)) {
        state.ids = state.ids.filter((id) => id !== action.payload);
      } else {
        state.ids.push(action.payload);
      }
    },
  },
});

export const { basculerFavori } = favorisSlice.actions;

export default favorisSlice.reducer;
