import {useState,type FormEvent} from "react";
import {Link,useNavigate} from "react-router-dom";
import {api} from "../lib/api";
import {useStore} from "../app/store";
import {money} from "../components/ProductCard";
export function CheckoutPage(){
 const {cart,subtotal,clear,user}=useStore();
 const [address,setAddress]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false); const nav=useNavigate();
 async function submit(e:FormEvent){
  e.preventDefault(); if(!user){nav("/login");return;} setBusy(true);setError("");
  try { const order=await api.createOrder(cart.map(x=>({productId:x.product.id,quantity:x.quantity})),address);
   await api.payOrder(order.id); clear(); nav("/orders");
  } catch(err){setError(err instanceof Error?err.message:"Checkout failed. Check your order history before retrying.");}
  finally{setBusy(false);}
 }
 if(!cart.length)return <main className="shell inner empty"><h2>Your cart is empty.</h2><Link className="primary" to="/">Shop now</Link></main>;
 return <main className="shell inner"><h1>Checkout</h1><div className="checkout">
  <form onSubmit={submit}><h2>Delivery address</h2><label>Full address<textarea required minLength={12} maxLength={500} value={address} onChange={e=>setAddress(e.target.value)} placeholder="House, street, area, city, state and PIN code"/></label>
   <p className="muted">Demo billing: the application simulates payment confirmation. No card or bank details are collected.</p>
   {error&&<p className="error">{error}</p>}<button className="primary" disabled={busy}>{busy?"Processing…":"Place order and pay"}</button>
  </form><aside className="summary"><h2>Order summary</h2>{cart.map(x=><p key={x.product.id}><span>{x.product.name} × {x.quantity}</span><b>{money(x.product.price*x.quantity)}</b></p>)}<hr/><p><strong>Total</strong><strong>{money(subtotal)}</strong></p></aside>
 </div></main>;
}