import {useState,type FormEvent} from "react";
import {Link,useNavigate} from "react-router-dom";
import {api,type OrderResult} from "../lib/api";
import {useStore} from "../app/store";
import {money} from "../components/ProductCard";
type Address={fullName:string;phone:string;line1:string;line2:string;city:string;state:string;pinCode:string;landmark:string};
const emptyAddress:Address={fullName:"",phone:"",line1:"",line2:"",city:"",state:"Telangana",pinCode:"",landmark:""};
function formatAddress(a:Address){return [a.fullName,a.phone,a.line1,a.line2,a.landmark,a.city,a.state,a.pinCode].filter(Boolean).join(", ");}
export function CheckoutPage(){
 const {cart,subtotal,clear,user}=useStore();const [address,setAddress]=useState<Address>(emptyAddress);const [error,setError]=useState("");const [busy,setBusy]=useState(false);const [createdOrder,setCreatedOrder]=useState<OrderResult|null>(null);const nav=useNavigate();const delivery=subtotal>=999?0:49;const total=subtotal+delivery;
 function update<K extends keyof Address>(key:K,value:Address[K]){setAddress(old=>({...old,[key]:value}));}
 async function submit(e:FormEvent){e.preventDefault();if(!user){nav("/login?next=/checkout");return;}setBusy(true);setError("");try{const order=await api.createOrder(cart.map(x=>({productId:x.product.id,quantity:x.quantity})),formatAddress(address));setCreatedOrder(order);const paid=await api.payOrder(order.id);clear();nav("/orders",{state:{newOrderId:paid.id}});}catch(err){setError(err instanceof Error?err.message:"Unable to place the order. Please retry.");}finally{setBusy(false);}}
 async function retryPayment(){if(!createdOrder)return;setBusy(true);setError("");try{const paid=await api.payOrder(createdOrder.id);clear();nav("/orders",{state:{newOrderId:paid.id}});}catch(err){setError(err instanceof Error?err.message:"Payment confirmation failed. Retry payment for this order.");}finally{setBusy(false);}}
 if(!cart.length&&!createdOrder)return <main className="shell inner empty"><h2>Your cart is empty.</h2><Link className="primary" to="/">Continue shopping</Link></main>;
 return <main className="shell inner checkout-page"><span className="eyebrow">SECURE CHECKOUT</span><h1>Delivery details</h1><div className="checkout">
 <form onSubmit={createdOrder?(e=>{e.preventDefault();void retryPayment();}):submit}><h2>Where should we deliver?</h2><div className="address-grid">
 <label>Full name *<input required maxLength={120} autoComplete="name" value={address.fullName} onChange={e=>update("fullName",e.target.value)} placeholder="Recipient name"/></label>
 <label>Mobile number *<input required type="tel" inputMode="numeric" pattern="[6-9][0-9]{9}" title="Enter a valid 10-digit Indian mobile number" maxLength={10} autoComplete="tel-national" value={address.phone} onChange={e=>update("phone",e.target.value.replace(/\D/g,"").slice(0,10))} placeholder="10-digit mobile number"/></label>
 <label className="wide">House / Flat / Building *<input required maxLength={160} autoComplete="address-line1" value={address.line1} onChange={e=>update("line1",e.target.value)} placeholder="Flat, house number, building"/></label>
 <label className="wide">Street / Area / Locality *<input required maxLength={160} autoComplete="address-line2" value={address.line2} onChange={e=>update("line2",e.target.value)} placeholder="Street, area or locality"/></label>
 <label>City *<input required maxLength={80} autoComplete="address-level2" value={address.city} onChange={e=>update("city",e.target.value)} placeholder="City"/></label>
 <label>State *<select required value={address.state} onChange={e=>update("state",e.target.value)}><option value="">Select state</option>{["Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Delhi","Jammu and Kashmir","Ladakh"].map(s=><option key={s}>{s}</option>)}</select></label>
 <label>PIN code *<input required inputMode="numeric" pattern="[1-9][0-9]{5}" title="Enter a valid 6-digit PIN code" maxLength={6} value={address.pinCode} onChange={e=>update("pinCode",e.target.value.replace(/\D/g,"").slice(0,6))} placeholder="6-digit PIN code"/></label>
 <label>Landmark (optional)<input maxLength={120} value={address.landmark} onChange={e=>update("landmark",e.target.value)} placeholder="Nearby landmark"/></label></div>
 <p className="muted">Payment is simulated for this learning application. No card, UPI PIN or bank details are collected.</p>{error&&<p className="error" role="alert">{error}</p>}
 <button className="primary full" disabled={busy}>{busy?"Please wait…":createdOrder?"Retry payment confirmation":"Place order · "+money(total)}</button></form>
 <aside className="summary"><h2>Order summary</h2>{cart.map(x=><p key={x.product.id}><span>{x.product.name} × {x.quantity}</span><b>{money(x.product.price*x.quantity)}</b></p>)}<hr/><p><span>Subtotal</span><b>{money(subtotal)}</b></p><p><span>Delivery</span><b>{delivery?money(delivery):"FREE"}</b></p><hr/><p><strong>Total</strong><strong>{money(total)}</strong></p><Link to="/cart" className="text-link">← Edit cart</Link></aside></div></main>;
}