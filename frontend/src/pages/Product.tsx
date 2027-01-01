import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Heart, ShoppingBag } from "lucide-react";
import { api } from "../lib/api";
import type { Product } from "../types";
import { money } from "../components/ProductCard";
import { useStore } from "../app/store";

export function ProductPage() {
  const { id = "" } = useParams();
  const [p, setP] = useState<Product | null>(null);
  const [error, setError] = useState("");
  const { add, wishlist, toggleWish } = useStore();

  useEffect(() => {
    api.products()
      .then(d => setP(d.items.find(x => x.id === id) ?? null))
      .catch(e => setError(e instanceof Error ? e.message : "Unable to load product"));
  }, [id]);

  if (error) return <main className="shell notice error">{error}</main>;
  if (!p) return <main className="shell notice">Loading product…</main>;
  const saved = wishlist.includes(p.id);

  return (
    <main className="shell">
      <Link className="back" to="/">← Back to shopping</Link>
      <section className="detail">
        <img src={p.image_url} alt={p.name} />
        <div>
          <span className="eyebrow">{p.category}</span>
          <h1>{p.name}</h1>
          <p className="rating">★ 4.6 · Customer favorite</p>
          <strong className="price">{money(p.price)}</strong>
          <p>{p.description}</p>
          <p className="muted">Inclusive of applicable taxes. Delivery options confirmed at checkout.</p>
          <div className="detail-actions">
            <button className="primary" onClick={() => add(p)}><ShoppingBag /> Add to cart</button>
            <button className="outline" onClick={() => toggleWish(p.id)}><Heart fill={saved ? "currentColor" : "none"} /> {saved ? "Saved" : "Wishlist"}</button>
          </div>
          <small>Easy returns on eligible items within 7 days.</small>
        </div>
      </section>
    </main>
  );
}
