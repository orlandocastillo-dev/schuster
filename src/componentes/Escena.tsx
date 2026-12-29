import { color } from "../datos";
import type { Estampado } from "../datos";
import { CapaPrenda } from "../prendas/Prenda";

type Pieza = { forma: string; color: string; estampado?: Estampado };

/** Tres prendas por escena: la grande al centro y dos a los lados. Se usan mientras llegan las fotos de campaña. */
const ESCENAS: Record<string, Pieza[]> = {
  nuevo: [
    { forma: "camiseta", color: "Rojo", estampado: "leon" },
    { forma: "buzo", color: "Arena", estampado: "leon" },
    { forma: "gorra", color: "Blanco", estampado: "leon" },
  ],
  hombre: [
    { forma: "camiseta", color: "Negro", estampado: "palabra" },
    { forma: "chaqueta", color: "Verde oliva", estampado: "leon-pequeno" },
    { forma: "jeans", color: "Índigo", estampado: "leon-pequeno" },
  ],
  dama: [
    { forma: "camiseta-dama", color: "Blanco", estampado: "leon" },
    { forma: "top", color: "Rosa palo", estampado: "leon" },
    { forma: "jogger", color: "Negro", estampado: "leon-pequeno" },
  ],
  infantil: [
    { forma: "buzo", color: "Rojo", estampado: "leon" },
    { forma: "camiseta", color: "Amarillo", estampado: "leon" },
    { forma: "pantaloneta", color: "Azul oscuro", estampado: "leon-pequeno" },
  ],
  accesorios: [
    { forma: "gorra", color: "Negro", estampado: "leon" },
    { forma: "tula", color: "Rojo", estampado: "logo" },
    { forma: "visera", color: "Blanco", estampado: "leon" },
  ],
  todo: [
    { forma: "buzo", color: "Negro", estampado: "leon" },
    { forma: "camiseta", color: "Vinotinto", estampado: "leon" },
    { forma: "gorra", color: "Arena", estampado: "leon" },
  ],
};

export function Escena({ id, className = "" }: { id: keyof typeof ESCENAS | string; className?: string }) {
  const piezas = ESCENAS[id] ?? ESCENAS.todo;
  return (
    <div className={`escena ${className}`} aria-hidden="true">
      {piezas.map((p, i) => (
        <svg key={i} className={`escena__pieza escena__pieza--${i + 1}`} viewBox="0 0 400 500">
          <CapaPrenda forma={p.forma} color={color(p.color).hex} estampado={p.estampado ?? "leon"} sombra={false} />
        </svg>
      ))}
    </div>
  );
}
