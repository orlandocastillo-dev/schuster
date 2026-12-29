import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { buscarProductos, precio } from "../datos";
import { useAtraparFoco, useBloquearScroll } from "../lib/util";
import { FotoProducto } from "./FotoProducto";
import { Icono } from "./Iconos";

const SUGERENCIAS = ["Camiseta", "Buzo", "Jogger", "Gorra", "Jeans", "Chaqueta"];

export function Buscador({ abierto, cerrar: alCerrar }: { abierto: boolean; cerrar: () => void }) {
  const cerrar = () => {
    setTexto("");
    alCerrar();
  };
  const [texto, setTexto] = useState("");
  const caja = useRef<HTMLDivElement>(null);
  const ir = useNavigate();
  useBloquearScroll(abierto);
  useAtraparFoco(caja, abierto, cerrar);

  const lista = buscarProductos(texto);

  return (
    <div className={`buscador${abierto ? " buscador--abierto" : ""}`} onClick={cerrar} inert={!abierto} aria-hidden={!abierto}>
      <div className="buscador__caja" ref={caja} role="dialog" aria-modal="true" aria-label="Buscar productos" onClick={(e) => e.stopPropagation()}>
        <form
          className="buscador__fila"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (texto.trim()) ir(`/tienda?q=${encodeURIComponent(texto.trim())}`);
          }}
        >
          <Icono nombre="lupa" />
          <input
            type="search"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="¿Qué estás buscando?"
            aria-label="Buscar productos"
            autoComplete="off"
            data-foco-inicial
          />
          <button type="button" className="boton-icono" onClick={cerrar} aria-label="Cerrar la búsqueda">
            <Icono nombre="cerrar" />
          </button>
        </form>

        {!texto.trim() ? (
          <div className="buscador__sugerencias">
            <p>Lo más buscado</p>
            <div>
              {SUGERENCIAS.map((s) => (
                <button key={s} type="button" className="pastilla" onClick={() => setTexto(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : lista.length ? (
          <>
            <p className="buscador__cuenta" aria-live="polite">
              {lista.length} {lista.length === 1 ? "resultado" : "resultados"}
            </p>
            <ul className="buscador__lista">
              {lista.slice(0, 8).map((p) => (
                <li key={p.id}>
                  <Link to={`/producto/${p.id}`} onClick={cerrar}>
                    <span className="buscador__foto">
                      <FotoProducto producto={p} color={p.colores[0]} n={1} />
                    </span>
                    <span className="buscador__nombre">{p.nombre}</span>
                    <span className="buscador__precio">{precio(p.precio)}</span>
                  </Link>
                </li>
              ))}
            </ul>
            {lista.length > 8 && (
              <div className="buscador__mas">
                <Link to={`/tienda?q=${encodeURIComponent(texto.trim())}`} className="boton boton--borde-rojo" onClick={cerrar}>
                  <span>Ver los {lista.length} resultados</span>
                </Link>
              </div>
            )}
          </>
        ) : (
          <p className="buscador__cuenta" aria-live="polite">
            No encontramos “{texto}”. Prueba con otra palabra.
          </p>
        )}
      </div>
    </div>
  );
}
