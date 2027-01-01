import {useEffect,useState} from "react";import {Link} from "react-router-dom";import {api,type OrderResult} from "../lib/api";import {money} from "../components/ProductCard";
export function OrdersPage(){
 const [orders,setOrders]=useState<OrderResult[]>([]);const [error,setError]=useState("");const [loading,setLoading]=useState(true);
 useEffect(()=>{api.orders().then(setOrders).catch(e=>setError(e instanceof Error?e.message:"Order API unavailable")).finally(()=>setLoading(false));},[]);
 return <main className="shell inner"><span className="eyebrow">YOUR ACCOUNT</span><h1>Order history</h1>
 {loading?<p>Loading orders…</p>:error?<p className="error">{error}</p>:!orders.length?<div className="empty"><h2>No orders yet.</h2><Link className="primary" to="/">Start shopping</Link></div>:orders.map(o=><article className="order" key={o.id}><b>Order #{o.id}</b><span>{o.status} · {o.paymentStatus}</span><strong>{money(o.totalAmount)}</strong><small>{new Date(o.createdAt).toLocaleString()}</small>{o.items.map(i=><p key={i.productId}>{i.productName} × {i.quantity}</p>)}</article>)}
 </main>;
}