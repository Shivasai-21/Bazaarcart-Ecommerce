import {useEffect,useMemo,useState} from "react";
import {ArrowRight,Heart,ShieldCheck,Sparkles,Truck,Grid3X3,PackageCheck} from "lucide-react";
import {api} from "../lib/api";
import type {Product} from "../types";
import {ProductCard} from "../components/ProductCard";

const categoryDetails=[
 {name:"Fashion",caption:"Everyday style",image:"https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500"},
 {name:"Electronics",caption:"Smart essentials",image:"https://images.unsplash.com/photo-1498049794561-7780e7231661?w=500"},
 {name:"Home",caption:"Make room for comfort",image:"https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=500"},
 {name:"Beauty",caption:"Your daily ritual",image:"https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=500"},
 {name:"Grocery",caption:"Pantry favorites",image:"https://images.unsplash.com/photo-1542838132-92c53300491e?w=500"},
 {name:"Footwear",caption:"Step out in style",image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500"},
 {name:"Fitness",caption:"Move every day",image:"https://images.unsplash.com/photo-1518611012118-696072aa579a?w=500"},
 {name:"Kids",caption:"Little big ideas",image:"https://images.unsplash.com/photo-1516627145497-ae6968895b74?w=500"}
];
export function Home({search}:{search:string}){
 const [items,setItems]=useState<Product[]>([]);const [cat,setCat]=useState("All");const [loading,setLoading]=useState(true);const [error,setError]=useState("");const [sort,setSort]=useState("featured");
 useEffect(()=>{let live=true;api.products().then(d=>{if(live)setItems(d.items??[])}).catch(e=>{if(live)setError(e instanceof Error?e.message:"Product request failed")}).finally(()=>{if(live)setLoading(false)});return()=>{live=false}},[]);
 const categories=useMemo(()=>["All",...Array.from(new Set(items.map(p=>p.category))).sort()],[items]);
 const shown=useMemo(()=>items.filter(p=>(cat==="All"||p.category.toLowerCase()===cat.toLowerCase())&&`${p.name} ${p.description} ${p.category}`.toLowerCase().includes(search.toLowerCase())),[items,cat,search]);
 const popular=useMemo(()=>items.filter(p=>["P101","P102","P105","P116","P124","P127"].includes(p.id)),[items]);
 const sorted=useMemo(()=>{const list=[...shown];if(sort==="price-low")list.sort((a,b)=>a.price-b.price);if(sort==="price-high")list.sort((a,b)=>b.price-a.price);if(sort==="name")list.sort((a,b)=>a.name.localeCompare(b.name));return list;},[shown,sort]);
 return <main className="shell">
  <section className="hero"><div><span className="eyebrow"><Sparkles size={14}/> THE EVERYDAY EDIT</span><h1>Good finds.<br/><em>Great prices.</em></h1><p>Discover thoughtful picks for your home, your style and everything in between. A little something for every day.</p><a className="text-link" href="#shop">Explore the collection <ArrowRight size={16}/></a><div className="hero-note"><b>One destination.</b><span>More ways to make everyday better.</span></div></div><img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1400&auto=format&fit=crop" alt="Contemporary retail store"/><label>MADE FOR<br/><b>EVERYDAY LIVING</b></label></section>
  <section className="perks"><div><Truck/><b>Free delivery</b><small>On qualifying orders</small></div><div><ShieldCheck/><b>Secure shopping</b><small>Protected checkout experience</small></div><div><Heart/><b>Thoughtful picks</b><small>Things worth keeping</small></div></section>
  {!loading&&!error&&<section className="category-section"><div className="heading"><div><span className="eyebrow">FIND YOUR FAVORITES</span><h2>Shop by category</h2></div><small>{categories.length-1} categories</small></div><div className="category-grid">{categoryDetails.filter(c=>items.some(p=>p.category.toLowerCase()===c.name.toLowerCase())).map(c=><button className="category-tile" key={c.name} onClick={()=>{setCat(c.name);document.getElementById("shop")?.scrollIntoView({behavior:"smooth"});}}><img src={c.image} alt=""/><span><b>{c.name}</b><small>{c.caption}</small></span><ArrowRight size={17}/></button>)}</div></section>}
  {!loading&&!error&&cat==="All"&&!search&&<section className="popular-section"><div className="heading"><div><span className="eyebrow">A GOOD PLACE TO START</span><h2>Popular right now</h2></div><a className="text-link" href="#shop">View all <ArrowRight size={15}/></a></div><div className="grid popular-grid">{popular.slice(0,3).map(p=><ProductCard key={p.id} product={p}/>)}</div></section>}
  <section id="shop" className="shop-section"><div className="heading"><div><span className="eyebrow">CURATED FOR EVERYDAY</span><h2>{cat==="All"?"Shop the collection":cat}</h2></div><div className="shop-meta"><small>{shown.length} products</small><label className="sort-control">Sort by <select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name: A to Z</option></select></label></div></div><div className="filters">{categories.map(c=><button className={cat===c?"selected":""} key={c} onClick={()=>setCat(c)}>{c}</button>)}</div>
  {loading&&<div className="notice">Finding good things for you…</div>}{error&&<div className="notice error"><b>We couldn't load the collection.</b><span>{error}</span></div>}{!loading&&!error&&!shown.length&&<div className="notice">No products match your search.</div>}{!loading&&!error&&<section className="grid">{sorted.map(p=><ProductCard key={p.id} product={p}/>)}</section>}</section>
  <section className="trust-strip"><div><PackageCheck/><span><b>Made for easy shopping</b><small>Explore, compare and find your everyday essentials.</small></span></div><div><Grid3X3/><span><b>More to discover</b><small>Fresh categories and useful finds in one place.</small></span></div></section>
 </main>;
}
