import type {ProductResponse,User} from "../types";

const env = (import.meta as ImportMeta & { env: Record<string, string | undefined> }).env;
const base = (env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");
let accessToken: string | null = null;

// Keep short-lived access tokens in memory, not localStorage.
export function setAccessToken(token: string | null) {
  accessToken = token;
}

async function request<T>(path:string,init?:RequestInit):Promise<T>{
 const headers = new Headers(init?.headers);
 if (!headers.has("Content-Type") && init?.body) headers.set("Content-Type","application/json");
 if (accessToken) headers.set("Authorization",`Bearer ${accessToken}`);
 const response=await fetch(`${base}${path}`,{...init,headers});
 if(!response.ok){
   const detail=await response.text().catch(()=> "");
   throw new Error(`HTTP ${response.status}${detail ? `: ${detail}` : ""}`);
 }
 if(response.status===204) return undefined as T;
 return await response.json() as T;
}

export const api={
 products:()=>request<ProductResponse>("/api/v1/products"),
 login:(email:string,password:string)=>request<{accessToken:string;user:User}>("/api/v1/auth/login",{method:"POST",body:JSON.stringify({email,password})}),
 register:(name:string,email:string,password:string)=>request<{accessToken:string;user:User}>("/api/v1/auth/register",{method:"POST",body:JSON.stringify({name,email,password})}),
 me:()=>request<User>("/api/v1/auth/me"),
 createOrder:(items:Array<{productId:string;quantity:number}>,shippingAddress:string)=>request<{orderId:string;status:string}>("/api/v1/orders",{method:"POST",body:JSON.stringify({items,shippingAddress})}),
 orders:()=>request<Array<{id:string;status:string;total:number}>>("/api/v1/orders")
};
