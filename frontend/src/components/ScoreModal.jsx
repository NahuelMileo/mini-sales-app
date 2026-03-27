"use client";

// ScoreModal hace UNA sola cosa: asignar o actualizar el score de una venta existente.
// Recibe:
//   open    → controla visibilidad
//   sale    → objeto venta seleccionada (puede ser null mientras está cerrado)
//   onClose → callback para cerrar
//   onScored → callback para refrescar la lista

import { useState, useEffect } from "react";
import { scoreSale } from "@/lib/api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

// StarButton: botón de estrella individual, sin lógica propia.
function StarButton({ filled, onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="text-3xl text-yellow-400 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
    >
      {filled ? "★" : "☆"}
    </button>
  );
}

export default function ScoreModal({ open, sale, onClose, onScored }) {
  const [selected, setSelected] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Al abrir con una venta que ya tiene score, pre-seleccionarlo.
  useEffect(() => {
    if (sale) setSelected(sale.score ?? 0);
  }, [sale]);

  async function handleSubmit(e) {
    e.preventDefault();
    // Validación frontend: debe haber seleccionado entre 1 y 5.
    if (selected < 1 || selected > 5) {
      setError("Seleccioná un score entre 1 y 5.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      await scoreSale(sale.id, selected);
      onScored();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleOpenChange(isOpen) {
    if (!isOpen) {
      setSelected(0);
      setError("");
      onClose();
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Evaluar venta</DialogTitle>
          {sale && (
            <DialogDescription>
              <span className="font-medium text-foreground">{sale.customer}</span>
              {" · "}
              {sale.product}
              {" · "}
              <span className="font-medium text-foreground">
                ${Number(sale.amount).toLocaleString("es-AR")}
              </span>
            </DialogDescription>
          )}
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Seleccioná un score del 1 al 5</p>
            <div className="flex gap-1 justify-center py-2" role="group" aria-label="Score">
              {[1, 2, 3, 4, 5].map((n) => (
                <StarButton
                  key={n}
                  filled={n <= selected}
                  onClick={() => {
                    setSelected(n);
                    setError("");
                  }}
                  label={`${n} estrella${n !== 1 ? "s" : ""}`}
                />
              ))}
            </div>
            <p className="text-center text-sm text-muted-foreground h-5">
              {selected > 0 && `Score: ${selected} / 5`}
            </p>
          </div>

          {error && (
            <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading || selected === 0}>
              {loading ? "Guardando..." : "Guardar score"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
