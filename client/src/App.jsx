import { useCallback, useEffect, useState } from "react";
import { Code2, Plus } from "lucide-react";
import {
  createSnippet,
  deleteSnippet,
  fetchSnippets,
  updateSnippet,
} from "./api/snippetsApi.js";
import FilterBar from "./components/FilterBar.jsx";
import SnippetCard from "./components/SnippetCard.jsx";
import SnippetModal from "./components/SnippetModal.jsx";
import "./App.css";

export default function App() {
  const [snippets, setSnippets] = useState([]);
  const [search, setSearch] = useState("");
  const [language, setLanguage] = useState("All");
  const [favoriteOnly, setFavoriteOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSnippet, setEditingSnippet] = useState(null);

  const loadSnippets = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchSnippets({ search, language, favorite: favoriteOnly });
      setSnippets(data);
    } catch (err) {
      setError(err.response?.data?.error?.message || "Could not load snippets from API.");
    } finally {
      setLoading(false);
    }
  }, [search, language, favoriteOnly]);

  useEffect(() => {
    const timer = setTimeout(loadSnippets, 200);
    return () => clearTimeout(timer);
  }, [loadSnippets]);

  const handleSave = async (payload) => {
    if (editingSnippet) {
      await updateSnippet(editingSnippet._id, payload);
    } else {
      await createSnippet(payload);
    }
    await loadSnippets();
  };

  const handleDelete = async (id) => {
    try {
      await deleteSnippet(id);
      setSnippets((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.response?.data?.error?.message || "Failed to delete snippet.");
    }
  };

  const handleToggleFavorite = async (snippet) => {
    try {
      const updated = await updateSnippet(snippet._id, { isFavorite: !snippet.isFavorite });
      setSnippets((prev) =>
        prev.map((item) => (item._id === snippet._id ? updated : item))
      );
    } catch (err) {
      setError(err.response?.data?.error?.message || "Failed to update favorite.");
    }
  };

  const openCreateModal = () => {
    setEditingSnippet(null);
    setModalOpen(true);
  };

  const openEditModal = (snippet) => {
    setEditingSnippet(snippet);
    setModalOpen(true);
  };

  return (
    <div className="container">
      <header className="top-header">
        <div className="brand">
          <Code2 size={26} />
          <div>
            <h1>SnippetVault</h1>
            <p>Searchable developer snippet library</p>
          </div>
        </div>
        <button type="button" className="btn-primary" onClick={openCreateModal}>
          <Plus size={18} />
          New Snippet
        </button>
      </header>

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        language={language}
        onLanguageChange={setLanguage}
        favoriteOnly={favoriteOnly}
        onToggleFavoriteOnly={() => setFavoriteOnly((prev) => !prev)}
      />

      {error && <div className="alert error">{error}</div>}

      {loading ? (
        <p className="status-text">Loading snippets...</p>
      ) : snippets.length === 0 ? (
        <div className="empty-state">
          <p>No snippets match your current filters.</p>
        </div>
      ) : (
        <section className="grid">
          {snippets.map((snippet) => (
            <SnippetCard
              key={snippet._id}
              snippet={snippet}
              onEdit={openEditModal}
              onDelete={handleDelete}
              onToggleFavorite={handleToggleFavorite}
            />
          ))}
        </section>
      )}

      <SnippetModal
        isOpen={modalOpen}
        initialSnippet={editingSnippet}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      />
    </div>
  );
}
