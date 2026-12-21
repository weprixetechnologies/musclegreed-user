export function getShopApiBase() {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, "");
  }
  return "https://musclegreedbackend.weprixe.in/api";
}

export function formatINR(amount) {
  const n = Number(amount) || 0;
  return `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

export async function fetchShopBootstrap() {
  const res = await fetch(`${getShopApiBase()}/shop/bootstrap`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function fetchShopProducts(params = {}) {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "" && v !== "all") {
      sp.set(k, String(v));
    }
  });
  const qs = sp.toString();
  const res = await fetch(`${getShopApiBase()}/shop/products${qs ? `?${qs}` : ""}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function requestCartQuote({ items, couponCode, fulfillmentType, customerPhone, token }) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${getShopApiBase()}/shop/cart/quote`, {
    method: "POST",
    headers,
    body: JSON.stringify({ items, couponCode, fulfillmentType, customerPhone }),
  });
  return res.json();
}

export async function submitShopOrder(payload, token) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${getShopApiBase()}/shop/orders`, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function trackShopOrderApi(orderNumber, phone) {
  const sp = new URLSearchParams({ orderNumber, phone });
  const res = await fetch(`${getShopApiBase()}/shop/orders/track?${sp.toString()}`, {
    cache: "no-store",
  });
  return res.json();
}

export async function fetchPaymentSettings() {
  const res = await fetch(`${getShopApiBase()}/payment-settings`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function uploadProofFile(file) {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch(`${getShopApiBase()}/upload-proof`, {
    method: "POST",
    body: fd,
  });
  return res.json();
}
