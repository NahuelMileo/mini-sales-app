import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// cn() combina clsx (condicionales) + twMerge (evita conflictos de clases Tailwind).
// Ejemplo: cn("px-2 px-4") → "px-4"  (twMerge resuelve el conflicto)
//          cn("text-sm", isActive && "font-bold") → condicional vía clsx
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
