import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Heart, ShoppingBag, Truck, ShieldCheck, RotateCcw, PackageCheck } from "lucide-react";
import { api } from "../lib/api";
import type { Product } from "../types";
import { money } from "../components/ProductCard";
import { ProductCard } from "../components/ProductCard";
import { useStore } from "../app/store";

const highlights:Record<string,string[]> = {
 Fashion:["Comfort-focused everyday styling","Refer to the product image and description for design details","Check garment measurements before ordering"],
 Electronics:["Designed for everyday use","Check device compatibility before purchase","Keep the product packaging for eligible returns"],
 Home:["Practical addition to your everyday space","Care instructions depend on material and finish","Check dimensions before ordering"],
 Beauty:["For external use unless product label says otherwise","Review the ingredient list before use","Store as directed on the product packaging"],
 Grocery:["See product packaging for ingredients and allergen information","Store in a cool, dry place unless stated otherwise","Check best-before date on delivery"],
 Fitness:["Suitable for home fitness routines","Choose resistance or weight appropriate to your level","Follow product-specific usage instructions"],
 Kids:["Age suitability should be checked on packaging","Use with adult supervision where appropriate","Keep small parts away from children"],
};
export function ProductPage() {
 const { id = "" } = useParams();
 const [p, setP] = useState<Product | null>(null);
 const [all,setAll]=useState<Product[]>([]);
 const [error, setError] = useState("");
 const { add, wishlist, toggleWish } = useStore();
 useEffect(() => {let active=true;api.products().then(d=>{if(active){setAll(d.items);setP(d.items.find(x=>x.id===id)??null);}}).catch(e=>{if(active)setError(e instanceof Error?e.message:"Unable to load product");});return()=>{active=false};}, [id]);
 const saved = p?wishlist.includes(p.id):false;
 const related=useMemo(()=>p?all.filter(x=>x.category===p.category&&x.id!==p.id).slice(0,4):[],[all,p]);
 if (error) return <main className="shell notice error">{error}</main>;
 if (!p) return <main className="shell notice">Loading product…</main>;
 return <main className="shell product-page">
  <div className="breadcrumb"><Link to="/">Home</Link><span>/</span><span>{p.category}</span><span>/</span><b>{p.name}</b></div>
  <section className="detail detail-enhanced">
   <div className="detail-gallery"><img src={p.image_url} alt={p.name}/><span className="image-note">BAZAARCART EVERYDAY EDIT</span></div>
   <div className="detail-info">
    <span className="eyebrow">{p.category.toUpperCase()} · PRODUCT {p.id}</span>
    <h1>{p.name}</h1>
    <p className="detail-subtitle">{p.description}</p>
    <div className="detail-price"><strong>{money(p.price)}</strong><span>Inclusive of applicable taxes</span></div>
    <div className="detail-delivery"><Truck/><span><b>Delivery options</b><small>Enter your delivery address at checkout to review available delivery options.</small></span></div>
    <div className="detail-actions"><button className="primary" onClick={()=>add(p)}><ShoppingBag size={17}/> Add to cart</button><button className="outline" onClick={()=>toggleWish(p.id)}><Heart size={17} fill={saved?"currentColor":"none"}/>{saved?"Saved to wishlist":"Add to wishlist"}</button></div>
    <div className="detail-assurances"><span><ShieldCheck/>Secure checkout</span><span><RotateCcw/>Eligible 7-day returns</span><span><PackageCheck/>Order tracking</span></div>
   </div>
  </section>
  <section className="product-information"><div><span className="eyebrow">PRODUCT INFORMATION</span><h2>Details worth knowing</h2><p>{p.description}. Explore the product image and details before adding it to your basket.</p></div><ul>{(highlights[p.category]??["Designed for everyday use","Review product details before ordering","Keep packaging for eligible returns"]).map(x=><li key={x}>{x}</li>)}</ul></section>
  {related.length>0&&<section className="related-products"><div className="heading"><div><span className="eyebrow">MORE TO EXPLORE</span><h2>More from {p.category}</h2></div><Link className="text-link" to="/">Shop all <span>→</span></Link></div><div className="grid">{related.map(x=><ProductCard key={x.id} product={x}/>)}</div></section>}
 </main>;
}
