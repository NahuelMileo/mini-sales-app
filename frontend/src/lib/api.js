// api.js centraliza TODOS los fetch al backend.
// Al usar rutas relativas (/api/...) Next.js las intercepta con las rewrites
// definidas en next.config.js y las reenvía al backend sin exponer la URL al browser.
// Esto elimina el problema de CORS porque el request sale del servidor Next.js, no del browser.

const BASE = "/api";

async function handleResponse(res) {
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `Error ${res.status}`);
  }
  return data;
}

/** Devuelve { sales: Sale[], averageScore: number | null } */
export async function getSales() {
  const res = await fetch(`${BASE}/sales`, { cache: "no-store" });
  return handleResponse(res);
}

/**
 * Crea una venta nueva.
 * @param {{ customer: string, product: string, amount: number, score?: number }} body
 * @returns {Promise<Sale>}
 */
export async function createSale(body) {
  const res = await fetch(`${BASE}/sales`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return handleResponse(res);
}

/**
 * Asigna o actualiza el score de una venta.
 * @param {number} id
 * @param {number} score  Entero entre 1 y 5
 * @returns {Promise<Sale>}
 */
export async function scoreSale(id, score) {
  const res = await fetch(`${BASE}/sales/${id}/evaluate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ score }),
  });
  return handleResponse(res);
}
