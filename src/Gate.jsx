import {useEffect, useRef, useState} from 'react';
import {Navigate, useLocation} from 'react-router';
import App from './App';
import {scopeActivity} from './activity';
import {scopeCart} from './cart';

async function call(path, body) {
  const res = await fetch('/api/'+path, body ? {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)} : {cache:'no-store'});
  if (!res.ok) throw Error();
  return res.json();
}
function Login({clientId, refresh, error}) {
  const slot = useRef(null);
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!clientId) return;
    const el = slot.current;
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.onload = () => {
      if (!el.isConnected) return;
      const google = window.google.accounts.id;
      google.initialize({client_id:clientId, callback:async ({credential})=>{
        try {
          await call('login',{credential});
          refresh();
        } catch { setMessage('Google verification failed. Try again.'); }
      }});
      el.replaceChildren();
      google.renderButton(el,{theme:'outline',size:'large'});
    };
    script.onerror = () => setMessage('Unable to load Google. Check your connection and retry.');
    document.head.append(script);
    return () => script.remove();
  },[clientId]);
  return <main className="signin"><section><span>EZTechMovie</span><h1>StreamList</h1>
    <p>Sign in with Google to open your watchlist and cart.</p>
    <div ref={slot}/>
    <p role="status">{error || message || (!clientId && 'Google sign-in needs a Web client ID. See the setup guide.')}</p>
    {(error || message) && <button className="checkout-action" onClick={()=>location.reload()}>Retry</button>}
  </section></main>;
}
export default function Gate() {
  const [session,set] = useState(null);
  const route = useLocation();
  const seq = useRef(0);
  async function refresh() {
    const current = ++seq.current;
    try {
      const data = await call('session');
      if (current !== seq.current) return;
      scopeActivity(data.user);
      scopeCart(data.user);
      set(data);
    } catch {
      if (current === seq.current) set({error:'Reconnect to verify your session.'});
    }
  }
  useEffect(()=>{
    refresh();
    window.addEventListener('focus',refresh);
    window.addEventListener('online',refresh);
    return ()=>{window.removeEventListener('focus',refresh);window.removeEventListener('online',refresh);};
  },[]);
  useEffect(()=>{
    if (!session?.until) return;
    const timer = setTimeout(refresh, Math.max(0, session.until-Date.now()+100));
    return ()=>clearTimeout(timer);
  },[session]);
  async function logout() {
    try {
      await call('logout',{});
      window.google?.accounts.id.disableAutoSelect();
      await refresh();
    } catch { alert('Reconnect and try signing out again.'); }
  }
  if (!session) return <p role="status">Checking your session…</p>;
  if (!session.user) return route.pathname === '/login' ? <Login {...session} refresh={refresh}/> : <Navigate to="/login" replace/>;
  if (route.pathname === '/login') return <Navigate to="/" replace/>;
  return <App key={session.user} user={session.user} logout={logout}/>;
}
