import {Heart,MapPin,Search,ShoppingBag,UserRound,ClipboardList} from "lucide-react";
import {Link,NavLink,useNavigate} from "react-router-dom";
import {useStore} from "../app/store";
export function Header({search,onSearch}:{search:string;onSearch:(v:string)=>void}){
 const {count,wishlist,user}=useStore();const navigate=useNavigate();
 return <><div className="announcement">Free delivery on orders above ₹999 · Easy 7-day returns</div><header className="header">
 <Link className="brand" to="/"><span className="brand-mark">B</span>bazaar<strong>cart</strong></Link>
 <div className="delivery"><MapPin size={17}/><span><small>Delivering to</small><b>Hyderabad 500001</b></span></div>
 <label className="search"><Search size={18}/><input aria-label="Search products" placeholder="Search products, brands and more" value={search} onChange={e=>onSearch(e.target.value)}/></label>
 <div className="actions"><button onClick={()=>navigate(user?"/account":"/login")}><UserRound/><span>{user?.name??"Account"}</span></button>{user&&<Link to="/orders"><ClipboardList/><span>My Orders</span></Link>}<Link to="/wishlist"><Heart/><span>Wishlist</span><i>{wishlist.length}</i></Link><Link className="cart-link" to="/cart"><ShoppingBag/><span>Cart</span><b>{count}</b></Link></div>
 </header><nav className="nav"><NavLink to="/">Discover</NavLink><a href="/#shop">Fashion</a><a href="/#shop">Electronics</a><a href="/#shop">Home & living</a><a href="/#shop">Beauty</a><a href="/#shop">Deals</a></nav></>;
}
