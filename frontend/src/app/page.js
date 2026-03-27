"use client";

// page.js es el orquestador: mantiene el estado global de la página,
// dispara el fetch inicial y re-fetch después de cada operación,
// y decide qué modal abrir. NO contiene lógica de formularios ni de fetch.

import { useState, useEffect, useCallback } from "react";
import { getSales } from "@/lib/api";
import SaleModal from "@/components/SaleModal";
import ScoreModal from "@/components/ScoreModal";
import { Button } from "@/components/ui/button";

function ScoreBadge({ score }) {
  if (score == null)
    return <span className="text-muted-foreground text-sm">Sin evaluar</span>;

  const colors = ["", "bg-red-100 text-red-700", "bg-orange-100 text-orange-700",
    "bg-yellow-100 text-yellow-700", "bg-lime-100 text-lime-700", "bg-green-100 text-green-700"];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${colors[score]}`}>
      {"★".repeat(score)}{"☆".repeat(5 - score)}
    </span>
  );
}

export default function HomePage() {
  const [sales, setSales] = useState([]);
  const [averageScore, setAverageScore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  // Estado del modal "crear venta": booleano simple
  const [saleModalOpen, setSaleModalOpen] = useState(false);
  // Estado del modal "evaluar": guarda la venta seleccionada (o null)
  const [scoreModal, setScoreModal] = useState({ open: false, sale: null });

  const loadSales = useCallback(async () => {
    try {
      setFetchError("");
      const data = await getSales();
      setSales(data.sales);
      setAverageScore(data.averageScore);
    } catch (err) {
      setFetchError("No se pudo conectar con el servidor. Verificá que el backend esté corriendo.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSales();
  }, [loadSales]);

  return (
    <main className="max-w-4xl mx-auto px-4 py-10 space-y-6">
      {/* ── Header ──────────────────────────────────────────────── */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Ventas</h1>
          {averageScore !== null ? (
            <p className="text-sm text-muted-foreground mt-1">
              Score promedio:{" "}
              <span className="font-semibold text-foreground">
                {Number(averageScore).toFixed(2)} / 5
              </span>
            </p>
          ) : (
            !loading && (
              <p className="text-sm text-muted-foreground mt-1">
                Aún no hay ventas evaluadas.
              </p>
            )
          )}
        </div>
        <Button onClick={() => setSaleModalOpen(true)}>+ Nueva venta</Button>
      </div>

      {/* ── Error de conexión ────────────────────────────────────── */}
      {fetchError && (
        <div className="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {fetchError}
          <button
            className="ml-3 underline text-xs"
            onClick={loadSales}
          >
            Reintentar
          </button>
        </div>
      )}

      {/* ── Tabla ───────────────────────────────────────────────── */}
      {loading ? (
        <p className="text-muted-foreground text-sm">Cargando ventas...</p>
      ) : sales.length === 0 && !fetchError ? (
        <div className="rounded-lg border border-dashed py-16 text-center text-muted-foreground">
          No hay ventas registradas. Creá la primera.
        </div>
      ) : (
        <div className="rounded-lg border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Cliente</th>
                <th className="text-left px-4 py-3 font-medium">Producto</th>
                <th className="text-right px-4 py-3 font-medium">Monto</th>
                <th className="text-center px-4 py-3 font-medium">Score</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y">
              {sales.map((sale) => (
                <tr key={sale.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 font-medium">{sale.customer}</td>
                  <td className="px-4 py-3 text-muted-foreground">{sale.product}</td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    ${Number(sale.amount).toLocaleString("es-AR")}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <ScoreBadge score={sale.score} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setScoreModal({ open: true, sale })}
                    >
                      {sale.score != null ? "Reevaluar" : "Evaluar"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Modales ─────────────────────────────────────────────── */}
      <SaleModal
        open={saleModalOpen}
        onClose={() => setSaleModalOpen(false)}
        onCreated={loadSales}
      />
      <ScoreModal
        open={scoreModal.open}
        sale={scoreModal.sale}
        onClose={() => setScoreModal({ open: false, sale: null })}
        onScored={loadSales}
      />
    </main>
  );
}
