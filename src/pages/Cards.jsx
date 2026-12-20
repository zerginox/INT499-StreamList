import {useState} from 'react';
import {Link, Navigate} from 'react-router';
import {money} from '../cart';

const samples = ['1234 5678 9012 3456','4242 4242 4242 4242'];
export default function Cards({user,cart}) {
  const key = 'eztechmovie.cards.v1.'+user;
  const [cards,setCards] = useState(()=>{
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      return Array.isArray(saved) ? saved.filter(c=>samples.includes(c?.number) && /^\d{4}-\d{2}$/.test(c.expiry)) : [];
    } catch {return [];}
  });
  const [number,setNumber] = useState('');
  const [expiry,setExpiry] = useState('');
  const [status,notify] = useState('');
  if (!cart.count) return <Navigate to="/cart" replace/>;
  function save(next,message) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setCards(next);
      notify(message);
      setNumber('');
      setExpiry('');
    } catch { notify('Storage unavailable. No changes saved.'); }
  }
  function submit(e) {
    e.preventDefault();
    if (!samples.includes(number)) return notify('Use one of the two 16-digit test numbers shown.');
    if (!expiry || expiry < new Date().toISOString().slice(0,7)) return notify('Choose a current or future expiration month.');
    save([...cards.filter(c=>c.number!==number),{number,expiry}], 'Test card saved on this device. No charge made.');
  }
  return <div className="wrap shop-page payment">
    <title>Test checkout | StreamList</title>
    <Link to="/cart">Back to cart</Link><h1>Test checkout</h1>
    <p>Order total <strong>{money(cart.total)}</strong> · No payment will be processed.</p>
    <div className="cart-layout"><form onSubmit={submit} autoComplete="off">
      <h2>Test cards only</h2><p>Never enter real payment details. Use 1234 5678 9012 3456 or 4242 4242 4242 4242.</p>
      <label>Card number<input required inputMode="numeric" value={number} onChange={e=>{
        const digits = e.target.value.replace(/\D/g,'');
        notify('');setNumber(digits.match(/.{1,4}/g)?.join(' ') || '');
      }}/></label>
      <label>Expiration month<input type="month" required value={expiry} onChange={e=>setExpiry(e.target.value)}/></label>
      <button className="checkout-action">Save test card</button><p role="status">{status}</p>
    </form><aside className="cart-summary"><h2>Saved test cards</h2>
      {!cards.length && <p>No cards saved.</p>}
      {cards.map(c=><section key={c.number}><p>•••• {c.number.slice(-4)} · {c.expiry}</p>
        <button className="remove-item" onClick={()=>{setNumber(c.number);setExpiry(c.expiry);notify('Update the expiration month and save.');}}>Edit</button>{' '}
        <button className="remove-item" onClick={()=>save(cards.filter(x=>x!==c),'Card removed.')}>Remove</button></section>)}
    </aside></div>
  </div>;
}
