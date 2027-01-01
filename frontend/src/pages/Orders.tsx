import {useEffect,useState} from "react";
import {Link,useLocation} from "react-router-dom";
import {api,type OrderResult} from "../lib/api";
import {money} from "../components/ProductCard";
import {AccountSidebar} from "../components/AccountSidebar";
export function OrdersPage(){
 const [orders,setOrders]=useState<OrderResult[]>([]);const [error,setError]=useState("");const [loading,setLoading]=useState(true);const location=useLocation();const newOrderId=(location.state as {newOrderId?:number}|null)?.newOrderId;
 useEffect(()=>{let active=true;api.orders().then(data=>{if(active)setOrders(data);}).catch(e=>{if(active)setError(e instanceof Error?e.message:"Order history is unavailable");}).finally(()=>{if(active)setLoading(false);});return()=>{active=false};},[]);
 return <main className="shell inner account-page"><div className="account-layout"><AccountSidebar/><section className="account-content">
  <span className="eyebrow">PURCHASE HISTORY</span><h1>My orders</h1><p className="account-email">All orders placed using this account appear here.</p>
  {newOrderId&&<p className="success" role="status">Order #{newOrderId} was placed successfully.</p>}
  {loading?<p>Loading your orders…</p>:error?<p className="error" role="alert">{error}</p>:!orders.length?<div className="empty"><h2>You haven't placed an order yet.</h2><Link className="primary" to="/">Start shopping</Link></div>:<div className="orders-list">{orders.map(o=><article className="order-card" key={o.id}><header><div><small>ORDER NUMBER</small><b>#{o.id}</b></div><div><small>PLACED ON</small><b>{new Date(o.createdAt).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"})}</b></div><div><small>ORDER STATUS</small><b className={o.status==="CONFIRMED"?"status-good":"status-pending"}>{o.status.replace(/_/g," ")}</b></div><div><small>PAYMENT</small><b>{o.paymentStatus}</b></div></header><section>{o.items.map((item,index)=><div className="order-line" key={item.productId+"-"+index}><span>{item.productName} <small>× {item.quantity}</small></span><b>{money(item.lineTotal)}</b></div>)}</section><footer><span>{o.items.length} product line(s)</span><strong>Total: {money(o.totalAmount)}</strong></footer></article>)}</div>}
 </section></div></main>;
}
