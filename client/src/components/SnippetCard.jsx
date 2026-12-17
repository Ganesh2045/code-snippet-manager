import { useEffect, useRef, useState } from "react";
import { Check, Copy, Pencil, Star, Trash2 } from "lucide-react";

export default function SnippetCard({ snippet, onEdit, onDelete, onToggleFavorite }) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet.code);
      setCopied(true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article className="snippet-card">
      <div className="card-header">
        <div>
          <span className="badge">{snippet.language}</span>
          <h3>{snippet.title}</h3>
        </div>
        <button
          type="button"
          className="icon-btn"
          title="Toggle favorite"
          onClick={() => onToggleFavorite(snippet)}
        >
          <Star
            size={18}
            fill={snippet.isFavorite ? "#f59e0b" : "none"}
            color={snippet.isFavorite ? "#f59e0b" : "#94a3b8"}
          />
        </button>
      </div>

      {snippet.description && <p className="card-desc">{snippet.description}</p>}

      <div className="code-wrapper">
        <button type="button" className="copy-btn" onClick={handleCopy}>
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? "Copied!" : "Copy"}
        </button>
        <pre>
          <code>{snippet.code}</code>
        </pre>
      </div>

      <div className="card-footer">
        <div className="tags">
          {(snippet.tags || []).map((tag) => (
            <span key={tag} className="tag">
              #{tag}
            </span>
          ))}
        </div>

        <div className="card-actions">
          <button type="button" className="icon-btn" title="Edit" onClick={() => onEdit(snippet)}>
            <Pencil size={16} />
          </button>
          <button
            type="button"
            className="icon-btn danger"
            title="Delete"
            onClick={() => onDelete(snippet._id)}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}
