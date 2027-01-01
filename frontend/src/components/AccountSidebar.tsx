import {NavLink} from "react-router-dom";
import {ClipboardList,Heart,LayoutDashboard,MapPin,UserRound} from "lucide-react";

export function AccountSidebar(){
 return <aside className="account-sidebar" aria-label="Account navigation">
  <div className="account-sidebar-heading"><span className="eyebrow">YOUR ACCOUNT</span><h2>My account</h2></div>
  <nav>
   <NavLink to="/account"><LayoutDashboard size={17}/>Overview</NavLink>
   <NavLink to="/orders"><ClipboardList size={17}/>My Orders</NavLink>
   <NavLink to="/wishlist"><Heart size={17}/>My Wishlist</NavLink>
   <NavLink to="/account#addresses"><MapPin size={17}/>Addresses</NavLink>
   <NavLink to="/account#profile"><UserRound size={17}/>Profile Details</NavLink>
  </nav>
 </aside>;
}
