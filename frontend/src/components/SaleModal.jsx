"use client";

// SaleModal hace UNA sola cosa: recolectar datos de una venta nueva y enviarlos al backend.
// Recibe:
//   open      → controla si el Dialog está visible (estado en page.js)
//   onClose   → callback para cerrar (page.js actualiza su estado)
//   onCreated → callback para refrescar la lista tras crear exitosamente

import { useState } from "react";
import { createSale } from "@/lib/api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const EMPTY = { customer: "", product: "", amount: "", score: 0 };

export default function SaleModal({ open, onClose, onCreated }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
    setApiError("");
  }

  // Validación en frontend: evita un round-trip innecesario al backend.
  // El backend valida también (segunda línea de defensa).
  function validate() {
    const errs = {};
    if (!form.customer.trim()) errs.customer = "El cliente es requerido.";
    if (!form.product.trim()) errs.product = "El producto es requerido.";
    const amt = parseFloat(form.amount);
    if (!form.amount) {
      errs.amount = "El monto es requerido.";
    } else if (isNaN(amt) || amt <= 0) {
      errs.amount = "El monto debe ser un número mayor a 0.";
    }
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    setLoading(true);
    try {
      await createSale({
        customer: form.customer.trim(),
        product: form.product.trim(),
        amount: parseFloat(form.amount),
        ...(form.score > 0 && { score: form.score }),
      });
      setForm(EMPTY);
      onCreated();
      onClose();
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleOpenChange(isOpen) {
    if (!isOpen) {
      setForm(EMPTY);
      setErrors({});
      setApiError("");
      onClose();
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nueva venta</DialogTitle>
          <DialogDescription>
            Completá los datos de la venta.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="customer">Cliente</Label>
            <Input
              id="customer"
              name="customer"
              value={form.customer}
              onChange={handleChange}
              placeholder="Ej: Empresa S.A."
              autoFocus
            />
            {errors.customer && (
              <p className="text-xs text-destructive">{errors.customer}</p>
            )}
          </div>

          <div className="space-y-1">
            <Label htmlFor="product">Producto</Label>
            <Input
              id="product"
              name="product"
              value={form.product}
              onChange={handleChange}
              placeholder="Ej: Plan Premium"
            />
            {errors.product && (
              <p className="text-xs text-destructive">{errors.product}</p>
            )}
          </div>

          <div className="space-y-1">
            <Label htmlFor="amount">Monto ($)</Label>
            <Input
              id="amount"
              name="amount"
              type="number"
              min="0.01"
              step="0.01"
              value={form.amount}
              onChange={handleChange}
              placeholder="Ej: 1500"
            />
            {errors.amount && (
              <p className="text-xs text-destructive">{errors.amount}</p>
            )}
          </div>

          <div className="space-y-1">
            <Label>Score (opcional)</Label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, score: prev.score === star ? 0 : star }))}
                  className="text-2xl leading-none focus:outline-none text-yellow-400"
                  aria-label={`${star} estrella${star > 1 ? "s" : ""}`}
                >
                  {star <= form.score ? "★" : "☆"}
                </button>
              ))}
            </div>
          </div>

          {apiError && (
            <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md">
              {apiError}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Guardando..." : "Crear venta"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
