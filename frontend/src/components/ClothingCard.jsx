import { useState } from "react";
import { API_URL } from "../services/api";
import { getColorMeta } from "../utils/colors";

export default function ClothingCard({ item, actions }) {
  const [imgFailed, setImgFailed] = useState(false);
  const colorMeta = getColorMeta(item.color);

  return (
    <article className="sw-clothing-card">
      <div className="sw-clothing-media">
        {!imgFailed && item.imageUrl ? (
          <img
            src={API_URL + item.imageUrl}
            alt={item.name}
            className="sw-clothing-img"
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="sw-clothing-fallback">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="1" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-5-5L5 21" />
            </svg>
            <span>Photo unavailable</span>
          </div>
        )}
        <span className="sw-category-pill">{item.category}</span>
        {actions && <div className="sw-card-hover-actions">{actions}</div>}
      </div>

      <div className="sw-clothing-body">
        <h3 className="sw-clothing-name">{item.name}</h3>
        <p className="sw-clothing-type">{item.type || item.category}</p>

        <div className="sw-meta-row">
          <span className="sw-chip">
            <span
              className={`sw-swatch ${colorMeta.light ? "sw-swatch-light" : ""}`}
              style={{ backgroundColor: colorMeta.hex }}
              aria-hidden="true"
            />
            {colorMeta.label}
          </span>
          <span className="sw-chip">{item.season}</span>
          <span className="sw-chip sw-chip-accent">{item.style}</span>
        </div>
      </div>
    </article>
  );
}
