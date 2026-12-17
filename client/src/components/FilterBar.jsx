import { Search, Star } from "lucide-react";

const LANGUAGES = ["All", "JavaScript", "Python", "Bash", "SQL", "Docker", "YAML", "Other"];

export default function FilterBar({
  search,
  onSearchChange,
  language,
  onLanguageChange,
  favoriteOnly,
  onToggleFavoriteOnly,
}) {
  return (
    <div className="filter-bar">
      <div className="search-box">
        <Search size={16} />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search title, description, or tags..."
        />
      </div>

      <select value={language} onChange={(e) => onLanguageChange(e.target.value)}>
        {LANGUAGES.map((lang) => (
          <option key={lang} value={lang}>
            {lang === "All" ? "All Languages" : lang}
          </option>
        ))}
      </select>

      <button
        type="button"
        className={`btn-secondary ${favoriteOnly ? "active" : ""}`}
        onClick={onToggleFavoriteOnly}
      >
        <Star size={16} fill={favoriteOnly ? "currentColor" : "none"} />
        Favorites
      </button>
    </div>
  );
}
