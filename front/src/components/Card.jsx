import { Link } from "react-router-dom";

export default function Card({ title, emoji, slug, movie, year }) {
  return (
    <Link
      to={`/recette/${slug}`}
      className="card"
      style={{
        display: "block",
        background: "#fff",
        border: "1px solid #ddd",
        borderRadius: "12px",
        padding: "20px",
        textAlign: "center",
        textDecoration: "none",
        color: "#333",
        transition: "0.2s",
      }}
    >
      <span style={{ fontSize: "2rem", display: "block", marginBottom: "8px" }}>
        {emoji}
      </span>
      <h3>{title}</h3>
      <p style={{ fontSize: "0.9rem", color: "#555" }}>
        🎬 {movie} ({year})
      </p>
    </Link>
  );
}
