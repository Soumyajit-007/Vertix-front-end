'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import { apiFetch } from '@/lib/api';
import { ArrowUpRight, ReceiptText } from 'lucide-react';

type OrderItem = { id: string; assetId: string; assetTitle: string; assetSlug: string; license: string; unitPrice: string };
type Order = { id: string; orderNumber: string; total: string; paymentStatus: string; status: string; createdAt: string; items: OrderItem[] };
export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    apiFetch<{ data: { orders: Order[] } }>('/orders').then((result) => setOrders(result.data.orders))
      .catch((cause) => setError(cause instanceof Error ? cause.message : 'Could not load orders.'))
      .finally(() => setLoading(false));
  }, []);
  return <AppShell><div className="page-heading"><div><div className="eyebrow">Purchase history</div><h1 style={{ marginTop: 8 }}>Orders</h1><p>Completed orders and license records.</p></div></div>
    {error && <div className="alert alert-error">{error}</div>}
    {loading ? <div className="surface empty-state"><span className="spinner" /></div> : orders.length ? <div className="orders-list">{orders.map((order) => <article className="surface order-card" key={order.id}><header><div><div className="eyebrow">{order.orderNumber}</div><p className="table-sub">{new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(order.createdAt))}</p></div><div className="order-total"><span>{order.paymentStatus === 'DEMO_PAID' ? 'Demo paid' : order.paymentStatus}</span><strong>{Number(order.total).toFixed(2)}</strong></div></header><div className="order-items">{order.items.map((item) => <div key={item.id}><span>{item.assetTitle} <span className="badge">{item.license}</span></span><Link href={`/assets/${item.assetSlug}`}>Asset details <ArrowUpRight size={12} /></Link></div>)}</div></article>)}</div> : <div className="surface empty-state"><div className="empty-icon"><ReceiptText size={20} /></div><h3>No orders yet</h3><p>Your completed demo checkouts will appear here.</p><Link className="button button-primary" href="/discover">Discover assets</Link></div>}
  </AppShell>;
}
