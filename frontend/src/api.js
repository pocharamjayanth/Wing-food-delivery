const API_BASE = 'http://localhost:5000/api';

export async function fetchRestaurants({ search = '', vegOnly = false } = {}) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (vegOnly) params.set('vegOnly', 'true');

  const res = await fetch(`${API_BASE}/restaurants?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to load restaurants');
  return res.json();
}

export async function fetchRestaurantBySlug(slug) {
  const res = await fetch(`${API_BASE}/restaurants/${slug}`);
  if (!res.ok) throw new Error('Failed to load restaurant menu');
  return res.json();
}

export async function placeOrder(orderPayload) {
  const res = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderPayload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to place order');
  return data;
}

export async function fetchOrders() {
  const res = await fetch(`${API_BASE}/orders`);
  if (!res.ok) throw new Error('Failed to load orders');
  return res.json();
}

export async function registerUser({ name, email, password }) {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Registration failed');
  return data;
}

export async function loginUser({ email, password }) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Login failed');
  return data;
}