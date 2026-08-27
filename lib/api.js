import * as SecureStore from 'expo-secure-store';

// Defaults to production; override with EXPO_PUBLIC_API_BASE_URL for local dev
// against `PORT=3099 node server.js` on the erp repo (e.g. http://192.168.x.x:3099/api/mobile
// — use your machine's LAN IP, not localhost, since this runs on a physical device/simulator).
const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'https://erp.jjjk.com.au/api/mobile';

const TOKEN_KEY = 'jjjk_warehouse_token';

export async function getToken() {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

async function setToken(token) {
  return SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function clearToken() {
  return SecureStore.deleteItemAsync(TOKEN_KEY);
}

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try { data = await res.json(); } catch (e) { /* empty body */ }

  if (!res.ok) throw new ApiError((data && data.error) || `Request failed (${res.status})`, res.status);
  return data;
}

export async function login(email, password) {
  const data = await request('/login', { method: 'POST', body: { email, password } });
  await setToken(data.token);
  return data.user;
}

export async function getMe(token) {
  return (await request('/me', { token })).user;
}

// --- Warehouse ---

export async function getHires(token) {
  return (await request('/warehouse/hires', { token })).hires;
}

export async function getHireDetail(token, hireId) {
  return request(`/warehouse/hires/${hireId}`, { token });
}

export async function scanForHire(token, hireId, code) {
  return request(`/warehouse/hires/${hireId}/scan`, { method: 'POST', token, body: { code } });
}

export async function checkOutAllForHire(token, hireId) {
  return request(`/warehouse/hires/${hireId}/check-out-all`, { method: 'POST', token });
}

export async function checkInAllForHire(token, hireId) {
  return request(`/warehouse/hires/${hireId}/check-in-all`, { method: 'POST', token });
}

export async function globalScanIn(token, code) {
  return request('/warehouse/scan-in', { method: 'POST', token, body: { code } });
}

export async function getUnitByCode(token, code) {
  return request(`/warehouse/units/by-code/${encodeURIComponent(code)}`, { token });
}

export async function getUnitDetail(token, unitId) {
  return request(`/warehouse/units/${unitId}`, { token });
}

export async function quarantineUnit(token, unitId, description) {
  return request(`/warehouse/units/${unitId}/quarantine`, { method: 'POST', token, body: { description } });
}

export async function searchParts(token, q) {
  return (await request(`/warehouse/parts/search?q=${encodeURIComponent(q)}`, { token })).items;
}

export async function getPartsStocktakeSessions(token) {
  return (await request('/warehouse/parts-stocktake/sessions', { token })).sessions;
}

export async function createPartsStocktakeSession(token) {
  return request('/warehouse/parts-stocktake/new', { method: 'POST', token });
}

export async function getPartsStocktakeSession(token, sessionId) {
  return request(`/warehouse/parts-stocktake/${sessionId}`, { token });
}

export async function scanPartsStocktake(token, sessionId, barcode, mode, qty) {
  return request(`/warehouse/parts-stocktake/${sessionId}/scan`, { method: 'POST', token, body: { barcode, mode, qty } });
}

export async function countPartsStocktake(token, sessionId, catalogItemId, mode, qty) {
  return request(`/warehouse/parts-stocktake/${sessionId}/count`, { method: 'POST', token, body: { catalog_item_id: catalogItemId, mode, qty } });
}

export async function linkBarcodePartsStocktake(token, sessionId, catalogItemId, barcode, mode, qty) {
  return request(`/warehouse/parts-stocktake/${sessionId}/link-barcode`, { method: 'POST', token, body: { catalog_item_id: catalogItemId, barcode, mode, qty } });
}

export async function applyPartsStocktakeCount(token, countId) {
  return request(`/warehouse/parts-stocktake/counts/${countId}/apply`, { method: 'POST', token });
}

export async function completePartsStocktakeSession(token, sessionId, notes) {
  return request(`/warehouse/parts-stocktake/${sessionId}/complete`, { method: 'POST', token, body: { notes } });
}

export { ApiError };
