import { useEffect, useState } from "react";
import { X } from "lucide-react";

const LANGUAGES = ["JavaScript", "Python", "Bash", "SQL", "Docker", "YAML", "Other"];

const EMPTY_FORM = {
  title: "",
  language: "JavaScript",
  description: "",
  code: "",
  tagsText: "",
  isFavorite: false,
};

export default function SnippetModal({ isOpen, initialSnippet, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialSnippet) {
      setForm({
        title: initialSnippet.title || "",
        language: initialSnippet.language || "JavaScript",
        description: initialSnippet.description || "",
        code: initialSnippet.code || "",
        tagsText: (initialSnippet.tags || []).join(", "),
        isFavorite: Boolean(initialSnippet.isFavorite),
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setError("");
  }, [initialSnippet, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.code.trim()) {
      setError("Title and code are both required.");
      return;
    }

    const tags = form.tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    setSubmitting(true);
    setError("");
    try {
      await onSave({
        title: form.title.trim(),
        language: form.language,
        description: form.description.trim(),
        code: form.code,
        tags,
        isFavorite: form.isFavorite,
      });
      onClose();
    } catch (err) {
      setError(err.response?.data?.error?.message || "Failed to save snippet.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{initialSnippet ? "Edit Snippet" : "New Snippet"}</h2>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {error && <div className="alert error">{error}</div>}

          <label>
            Title *
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Docker Compose Healthcheck"
              maxLength={100}
            />
          </label>

          <label>
            Language *
            <select
              value={form.language}
              onChange={(e) => setForm({ ...form, language: e.target.value })}
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </label>

          <label>
            Description
            <input
              type="text"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Short note on when to use this"
              maxLength={300}
            />
          </label>

          <label>
            Code *
            <textarea
              rows={7}
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              placeholder="Paste or write your snippet..."
            />
          </label>

          <label>
            Tags (comma-separated)
            <input
              type="text"
              value={form.tagsText}
              onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
              placeholder="docker, devops, cli"
            />
          </label>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={form.isFavorite}
              onChange={(e) => setForm({ ...form, isFavorite: e.target.checked })}
            />
            Mark as favorite
          </label>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? "Saving..." : "Save Snippet"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
