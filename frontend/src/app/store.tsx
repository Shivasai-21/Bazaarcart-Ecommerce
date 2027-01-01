import {createContext,useContext,useEffect,useMemo,useState,type ReactNode} from "react";
import type {CartLine,Product,User} from "../types";
import {readStorage,writeStorage} from "../lib/storage";
import {api,setAccessToken} from "../lib/api";
interface Store {cart:CartLine[];wishlist:string[];user:User|null;add:(p:Product)=>void;quantity:(id:string,n:number)=>void;remove:(id:string)=>void;toggleWish:(id:string)=>void;setUser:(u:User|null)=>void;clear:()=>void;count:number;subtotal:number}
const Context=createContext<Store|null>(null);
export function StoreProvider({children}:{children:ReactNode}){
 const [cart,setCart]=useState<CartLine[]>(()=>readStorage<unknown>("bc_cart_v1",[]).then ? [] : (()=>{const raw=readStorage<unknown>("bc_cart_v1",[]);return Array.isArray(raw)?raw.filter((x):x is CartLine=>!!x&&typeof x==="object"&&!!(x as CartLine).product&&typeof (x as CartLine).product.id==="string"&&Number.isInteger((x as CartLine).quantity)&&(x as CartLine).quantity>0):[]})());
 const [wishlist,setWishlist]=useState<string[]>(()=>readStorage("bc_wishlist_v1",[]));
 const [user,setUser]=useState<User|null>(null);
 useEffect(()=>{if(!readStorage<string|null>("bc_access_token",null))return;api.me().then(setUser).catch(()=>{setAccessToken(null);setUser(null);});},[]);
 useEffect(()=>writeStorage("bc_cart_v1",cart),[cart]);
 useEffect(()=>writeStorage("bc_wishlist_v1",wishlist),[wishlist]);
 const value=useMemo<Store>(()=>({cart,wishlist,user,
 add:p=>setCart(old=>{const line=old.find(x=>x.product.id===p.id);return line?old.map(x=>x.product.id===p.id?{...x,quantity:x.quantity+1}:x):[...old,{product:p,quantity:1}]}),
 quantity:(id,n)=>setCart(old=>n<=0?old.filter(x=>x.product.id!==id):old.map(x=>x.product.id===id?{...x,quantity:n}:x)),
 remove:id=>setCart(old=>old.filter(x=>x.product.id!==id)),
 toggleWish:id=>setWishlist(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]),
 setUser,clear:()=>setCart([]),count:cart.reduce((s,x)=>s+x.quantity,0),subtotal:cart.reduce((s,x)=>s+x.product.price*x.quantity,0)
 }),[cart,wishlist,user]);
 return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useStore(){const value=useContext(Context);if(!value)throw new Error("useStore must be inside StoreProvider");return value;}
