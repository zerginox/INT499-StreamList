import { useState } from 'react';
import { Shirt, Smartphone, Ticket } from 'lucide-react';

export default function ProductImage({ product }) {
  const [failed, setFailed] = useState(false);
  const Icon = product.isPlan ? Ticket : product.service.endsWith('Case') ? Smartphone : Shirt;
  return <div aria-hidden="true" className={'product-image product-tone-' + product.id}>
    <Icon className="product-fallback" strokeWidth={1.3} />
    {!failed && <img src={product.img} alt="" loading="lazy" onLoad={e => e.currentTarget.classList.add('loaded')}
      onError={() => setFailed(true)} />}
  </div>;
}
