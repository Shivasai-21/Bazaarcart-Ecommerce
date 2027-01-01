import {Link,useNavigate} from "react-router-dom";
import {setAccessToken} from "../lib/api";
import {useStore} from "../app/store";
import {AccountSidebar} from "../components/AccountSidebar";

export function AccountPage(){
 const {user,setUser}=useStore();const nav=useNavigate();
 if(!user)return <main className="shell inner"><Link to="/login">Sign in</Link></main>;
 return <main className="shell inner account-page">
  <div className="account-layout"><AccountSidebar/>
   <section className="account-content">
    <span className="eyebrow">ACCOUNT OVERVIEW</span><h1>Hello, {user.name}</h1><p className="account-email">{user.email}</p>
    <div className="account-shortcuts">
     <Link to="/orders"><span><b>My Orders</b><small>Track and review your purchases</small></span><strong>View orders →</strong></Link>
     <Link to="/wishlist"><span><b>My Wishlist</b><small>Products you have saved</small></span><strong>View wishlist →</strong></Link>
    </div>
    <section className="account-profile" id="profile"><h2>Profile details</h2><p><span>Name</span><b>{user.name}</b></p><p><span>Email</span><b>{user.email}</b></p></section>
    <button className="outline account-signout" onClick={()=>{setAccessToken(null);setUser(null);nav("/");}}>Sign out</button>
   </section>
  </div>
 </main>;
}
