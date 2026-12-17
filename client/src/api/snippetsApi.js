import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1",
});

export const fetchSnippets = async ({ search = "", language = "All", favorite = false }) => {
  const params = {};
  if (search.trim()) params.search = search.trim();
  if (language && language !== "All") params.language = language;
  if (favorite) params.favorite = "true";

  const { data } = await api.get("/snippets", { params });
  return data.data;
};

export const createSnippet = async (payload) => {
  const { data } = await api.post("/snippets", payload);
  return data.data;
};

export const updateSnippet = async (id, payload) => {
  const { data } = await api.put(`/snippets/${id}`, payload);
  return data.data;
};

export const deleteSnippet = async (id) => {
  const { data } = await api.delete(`/snippets/${id}`);
  return data.data;
};
