import type {ProductResponse,User} from "../types";
const env = (import.meta as ImportMeta & { env: Record<string, string | undefined> }).env;
const base = (env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");
let accessToken: string | null = (() => { try { return sessionStorage.getItem("bc_access_token"); } catch { return null; } })();
export function hasAccessToken() { return Boolean(accessToken); }
export function setAccessToken(token: string | null) {
 accessToken = token;
 try { if (token) sessionStorage.setItem("bc_access_token", token); else sessionStorage.removeItem("bc_access_token"); } catch { /* storage may be disabled */ }
}
async function request<T>(path:string,init?:RequestInit):Promise<T>{
 const headers = new Headers(init?.headers);
 if (!headers.has("Content-Type") && init?.body) headers.set("Content-Type","application/json");
 if (accessToken) headers.set("Authorization",`Bearer ${accessToken}`);
 const response=await fetch(`${base}${path}`,{...init,headers});
 if(!response.ok){const detail=await response.text().catch(()=> "");throw new Error(`HTTP ${response.status}${detail ? `: ${detail}` : ""}`);}
 if(response.status===204) return undefined as T;
 return await response.json() as T;
}
export interface OrderLine { productId:string; quantity:number }
export interface OrderResult { id:number; status:string; paymentStatus:string; totalAmount:number; createdAt:string; items:Array<{productId:string;productName:string;quantity:number;unitPrice:number;lineTotal:number}> }
export const api={
 products:()=>request<ProductResponse>("/api/v1/products"),
 login:(email:string,password:string)=>request<{accessToken:string;user:User}>("/api/v1/auth/login",{method:"POST",body:JSON.stringify({email,password})}),
 register:(name:string,email:string,password:string)=>request<{accessToken:string;user:User}>("/api/v1/auth/register",{method:"POST",body:JSON.stringify({name,email,password})}),
 me:()=>request<User>("/api/v1/auth/me"),
 createOrder:(items:OrderLine[],shippingAddress:string)=>{
  if(!Array.isArray(items)||items.length===0) throw new Error("Your cart is empty.");
  if(items.some(x=>!x||typeof x.productId!=="string"||!x.productId.trim()||!Number.isInteger(x.quantity)||x.quantity<1||x.quantity>20))
   throw new Error("Your cart contains an invalid product or quantity. Remove the item and add it again.");
  if(typeof shippingAddress!=="string"||shippingAddress.trim().length<12) throw new Error("Enter a complete delivery address (at least 12 characters).");
  return request<OrderResult>("/api/v1/orders",{method:"POST",body:JSON.stringify({items,shippingAddress:shippingAddress.trim()})});
 },
 payOrder:(id:number)=>request<OrderResult>(`/api/v1/orders/${id}/payment`,{method:"POST"}),
 orders:()=>request<OrderResult[]>("/api/v1/orders")
};