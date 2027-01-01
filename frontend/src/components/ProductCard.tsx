import {Heart,Plus,ArrowUpRight} from "lucide-react";
import {Link} from "react-router-dom";
import type {Product} from "../types";
import {useStore} from "../app/store";

export const money=(n:number)=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(n);

export function ProductCard({product}:{product:Product}){
 const {add,wishlist,toggleWish}=useStore();
 const saved=wishlist.includes(product.id);
 return <article className="product">
  <div className="photo">
   <Link to={`/products/${encodeURIComponent(product.id)}`} aria-label={`View ${product.name}`}>
    <img src={product.image_url} alt={product.name} loading="lazy"/>
   </Link>
   <span className="product-tag">EVERYDAY FIND</span>
   <button className="heart" aria-label={saved?"Remove from wishlist":"Add to wishlist"} aria-pressed={saved} onClick={()=>toggleWish(product.id)}><Heart fill={saved?"currentColor":"none"}/></button>
  </div>
  <div className="pbody">
   <small><span>{product.category}</span><span className="product-code">{product.id}</span></small>
   <Link className="pname" to={`/products/${encodeURIComponent(product.id)}`}>{product.name}</Link>
   <p>{product.description}</p>
   <div className="buy"><b>{money(product.price)}</b><button aria-label={`Add ${product.name} to cart`} onClick={()=>add(product)}><Plus size={15}/> Add</button></div>
   <Link className="card-details" to={`/products/${encodeURIComponent(product.id)}`}>View product details <ArrowUpRight size={13}/></Link>
  </div>
 </article>;
}
