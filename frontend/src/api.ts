import { Customer, DashboardSummary, Inventory, Order, Product } from './types';

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:8000';

// ================= AUTH =================
export async function login(username: string, password: string) {
  const resp = await fetch(
    `${API_BASE}/auth/login_secure.php?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`
  );

  const data = await resp.json();

  if (data.status === "success") {
    return {
      token: "secure-token",
      user: { id: 1, username, role: "admin" }
    };
  } else {
    throw new Error("Sai tài khoản hoặc mật khẩu");
  }
}

export async function vulnLogin(username: string, password: string) {
  const resp = await fetch(
    `${API_BASE}/auth/login_vuln.php?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`
  );

  const data = await resp.json();

  if (data.status === "success") {
    return {
      token: "hacked-token",
      message: "💀 Hack thành công",
      data: data.data || []
    };
  } else {
    throw new Error("Hack thất bại");
  }
}

// ================= DASHBOARD =================
export async function fetchDashboard(): Promise<DashboardSummary> {
  return fetch(`${API_BASE}/dashboard/summary.php`)
    .then(res => res.json());
}

// ================= PRODUCTS =================
export async function fetchProducts(): Promise<Product[]> {
  return fetch(`${API_BASE}/products/get_all.php`)
    .then(res => res.json());
}

export async function createProduct(product: Partial<Product>) {
  return fetch(`${API_BASE}/products/create.php`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(product as any)
  }).then(res => res.json());
}

export async function deleteProduct(id: number) {
  return fetch(`${API_BASE}/products/delete.php?id=${id}`)
    .then(res => res.json());
}
export async function fetchOrderDetails(orderId: number) {
  return fetch(`${API_BASE}/orders/get_detail.php?id=${orderId}`)
    .then(res => res.json());
}

export async function updateOrderStatus(orderId: number, status: string) {
  return fetch(`${API_BASE}/orders/update_status.php`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ order_id: String(orderId), status })
  }).then(res => res.json());
}
// ================= CUSTOMERS =================
export async function fetchCustomers(): Promise<Customer[]> {
  return fetch(`${API_BASE}/customers/get_all.php`)
    .then(res => res.json());
}

export async function createCustomer(customer: Partial<Customer>) {
  return fetch(`${API_BASE}/customers/create.php`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(customer as any)
  }).then(res => res.json());
}

export async function deleteCustomer(id: number) {
  return fetch(`${API_BASE}/customers/delete.php?id=${id}`)
    .then(res => res.json());
}

// ================= INVENTORY =================
export async function fetchInventory(): Promise<Inventory[]> {
  return fetch(`${API_BASE}/inventory/get_all.php`)
    .then(res => res.json());
}

export async function addInventory(product_id: number, quantity: number) {
  return fetch(`${API_BASE}/inventory/add.php`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ product_id: String(product_id), quantity: String(quantity) })
  }).then(res => res.json());
}

export async function removeInventory(product_id: number, quantity: number) {
  return fetch(`${API_BASE}/inventory/remove.php`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ product_id: String(product_id), quantity: String(quantity) })
  }).then(res => res.json());
}

// ================= ORDERS =================
export async function fetchOrders(): Promise<Order[]> {
  return fetch(`${API_BASE}/orders/get_all.php`)
    .then(res => res.json());
}

export async function createOrder(customer_id: number, items: { product_id: number; quantity: number }[]) {
  return fetch(`${API_BASE}/orders/create.php`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      customer_id: String(customer_id),
      items: JSON.stringify(items)
    })
  }).then(res => res.json());
}

export async function deleteOrder(id: number) {
  return fetch(`${API_BASE}/orders/delete.php?id=${id}`)
    .then(res => res.json());
}