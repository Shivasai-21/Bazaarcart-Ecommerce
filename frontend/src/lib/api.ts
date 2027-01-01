import type {ProductResponse,User} from "../types";
const env = (import.meta as ImportMeta & { env: Record<string, string | undefined> }).env;
const base = (env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");
async function request<T>(path:string,init?:RequestInit):Promise<T>{
 const response=await fetch(`${base}${path}`,{...init,headers:{"Content-Type":"application/json",...init?.headers}});
 if(!response.ok){const detail=await response.text().catch(()=>"");throw new Error(`HTTP ${response.status}${detail ? `: ${detail}` : ""}`);}
 return await response.json() as T;
}
export const api={
 products:()=>request<ProductResponse>("/api/v1/products"),
 login:(email:string,password:string)=>request<{accessToken:string;user:User}>("/api/v1/auth/login",{method:"POST",body:JSON.stringify({email,password})}),
 register:(name:string,email:string,password:string)=>request<{accessToken:string;user:User}>("/api/v1/auth/register",{method:"POST",body:JSON.stringify({name,email,password})}),
 createOrder:(items:Array<{productId:string;quantity:number}>,shippingAddress:string)=>request<{id:string;status:string}>("/api/v1/orders",{method:"POST",body:JSON.stringify({items,shippingAddress})}),
 orders:()=>request<Array<{id:string;status:string;total:number}>>("/api/v1/orders")
};
