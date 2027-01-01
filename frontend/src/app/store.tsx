import {createContext,useContext,useEffect,useMemo,useState,type ReactNode} from "react";
import type {CartLine,Product,User} from "../types";
import {readStorage,writeStorage} from "../lib/storage";
interface Store{cart:CartLine[];wishlist:string[];user:User|null;add:(p:Product)=>void;quantity:(id:string,n:number)=>void;remove:(id:string)=>void;toggleWish:(id:string)=>void;setUser:(u:User|null)=>void;clear:()=>void;count:number;subtotal:number}
const Context=createContext<Store|null>(null);const USER_KEY="bc_user_v2";const cartKey=(id?:string)=>id?"bc_cart_user_"+id:"bc_cart_guest_v2";
export function StoreProvider({children}:{children:ReactNode}){
 const initialUser=readStorage<User|null>(USER_KEY,null);
 const [user,setUserState]=useState<User|null>(initialUser);
 const [cart,setCart]=useState<CartLine[]>(()=>readStorage(cartKey(initialUser?.id),[]));
 const [wishlist,setWishlist]=useState<string[]>(()=>readStorage("bc_wishlist_v2",[]));
 useEffect(()=>writeStorage(cartKey(user?.id),cart),[cart,user?.id]);
 useEffect(()=>writeStorage("bc_wishlist_v2",wishlist),[wishlist]);
 useEffect(()=>{if(user)writeStorage(USER_KEY,user);else localStorage.removeItem(USER_KEY);},[user]);
 const setUser=(next:User|null)=>{setCart(readStorage(cartKey(next?.id),[]));setUserState(next);};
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
