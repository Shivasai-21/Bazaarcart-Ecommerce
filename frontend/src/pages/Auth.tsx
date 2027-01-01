import {useState,type FormEvent} from "react";
import {Link,useNavigate} from "react-router-dom";
import {api,setAccessToken} from "../lib/api";
import {useStore} from "../app/store";

export function AuthPage({mode}:{mode:"login"|"register"}){
 const [name,setName]=useState("");
 const [email,setEmail]=useState("");
 const [password,setPassword]=useState("");
 const [error,setError]=useState("");
 const [busy,setBusy]=useState(false);
 const {setUser}=useStore();
 const nav=useNavigate();

 async function submit(e:FormEvent){
  e.preventDefault();setBusy(true);setError("");
  try{
   const result=mode==="login"?await api.login(email,password):await api.register(name,email,password);
   setAccessToken(result.accessToken);
   setUser(result.user);
   nav("/");
  }catch(err){setError(err instanceof Error?err.message:"Authentication failed");}
  finally{setBusy(false);}
 }

 return <main className="auth-wrap"><form onSubmit={submit}>
  <span className="eyebrow">WELCOME TO BAZAARCART</span>
  <h1>{mode==="login"?"Welcome back.":"Create your account."}</h1>
  {mode==="register"&&<label>Name<input required maxLength={120} value={name} onChange={e=>setName(e.target.value)}/></label>}
  <label>Email<input type="email" required maxLength={254} autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/></label>
  <label>Password<input type="password" minLength={mode==="register"?12:1} maxLength={72} required autoComplete={mode==="login"?"current-password":"new-password"} value={password} onChange={e=>setPassword(e.target.value)}/></label>
  {mode==="register"&&<small>Use at least 12 characters. Never reuse a password from another service.</small>}
  {error&&<p className="error">{error}</p>}
  <button className="primary full" disabled={busy}>{busy?"Please wait…":mode==="login"?"Sign in":"Create account"}</button>
  <p>{mode==="login"?"New to BazaarCart?":"Already registered?"} <Link to={mode==="login"?"/register":"/login"}>{mode==="login"?"Create account":"Sign in"}</Link></p>
 </form></main>;
}
