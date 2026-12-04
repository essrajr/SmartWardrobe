import api from "./api";

// Enlève les filtres vides pour ne pas les envoyer au backend
function cleanParams(params) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== "" && value != null)
  );
}

export const getCategories = () => api.get("/api/categories");

export const getClothes = (filters = {}) =>
  api.get("/api/clothes", { params: cleanParams(filters) });

export const getClothing = (id) => api.get(`/api/clothes/${id}`);

// data est un FormData (texte + image). Ne pas fixer le Content-Type : axios s'en charge.
export const addClothing = (data) => api.post("/api/clothes", data);

export const updateClothing = (id, data) => api.put(`/api/clothes/${id}`, data);

export const deleteClothing = (id) => api.delete(`/api/clothes/${id}`);

export const getOutfits = (occasion, season, extra = {}) =>
  api.get("/api/outfits", { params: cleanParams({ occasion, season, ...extra }) });

export const getSavedOutfits = () => api.get("/api/saved-outfits");

export const saveOutfit = (data) => api.post("/api/saved-outfits", data);

export const deleteSavedOutfit = (id) => api.delete(`/api/saved-outfits/${id}`);
