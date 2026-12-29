import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { enlaceWhatsApp, porNovedad, productos, SECCIONES, tienda, type Producto } from "../datos";
import { Icono, IconoInstagram, IconoWhatsApp } from "../componentes/Iconos";
import { TarjetaProducto } from "../componentes/TarjetaProducto";
import { Escena } from "../componentes/Escena";
import { useTitulo, conTransicion, sinMovimiento } from "../lib/util";
import { Palabra } from "../marca/Logo";

/* ---------- Vitrina: el carrusel grande de arriba ---------- */

const DIAPOSITIVAS = [
  {
    escena: "nuevo",
    sobre: "Temporada 2026",
    titulo: ["Nueva", "colección"],
    texto: "Camisetas, buzos y gorras con el león de Schuster. Recién llegadas a la tienda.",
    boton: "Comprar ahora",
    enlace: "/tienda?orden=nuevo",
  },
  {
    escena: "dama",
    sobre: "Para ella",
    titulo: ["Dama"],
    texto: "Cortes entallados, tops y joggers para moverte todo el día.",
    boton: "Ver dama",
    enlace: "/dama",
  },
  {
    escena: "hombre",
    sobre: "Para él",
    titulo: ["Hombre"],
    texto: "Básicos de algodón, chaquetas y jeans que combinan con todo.",
    boton: "Ver hombre",
    enlace: "/hombre",
  },
  {
    escena: "accesorios",
    sobre: "Completa tu pinta",
    titulo: ["Accesorios"],
    texto: "Gorras, viseras, tulas y morrales con la marca.",
    boton: "Ver accesorios",
    enlace: "/accesorios",
  },
];

function Vitrina() {
  const [i, setI] = useState(0);
  const [pausa, setPausa] = useState(false);
  const total = DIAPOSITIVAS.length;
  const ir = (n: number) => setI((n + total) % total);

  useEffect(() => {
    if (pausa || sinMovimiento()) return;
    const t = setTimeout(() => setI((n) => (n + 1) % total), 6500);
    return () => clearTimeout(t);
  }, [i, pausa, total]);

  // Deslizar con el dedo en el celular
  const toque = useRef<number | null>(null);

  return (
    <section
      className="vitrina"
      aria-roledescription="carrusel"
      aria-label="Colecciones"
      onMouseEnter={() => setPausa(true)}
      onMouseLeave={() => setPausa(false)}
      onFocus={() => setPausa(true)}
      onBlur={() => setPausa(false)}
      onTouchStart={(e) => (toque.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (toque.current == null) return;
        const dx = e.changedTouches[0].clientX - toque.current;
        toque.current = null;
        if (Math.abs(dx) > 50) ir(i + (dx < 0 ? 1 : -1));
      }}
    >
      <div className="vitrina__fondo" aria-hidden="true">
        <Palabra className="vitrina__palabra" />
      </div>
      {DIAPOSITIVAS.map((d, k) => (
        <div
          key={d.escena}
          className={`vitrina__diapo${k === i ? " vitrina__diapo--activa" : ""}`}
          role="group"
          aria-roledescription="diapositiva"
          aria-label={`${k + 1} de ${total}: ${d.titulo.join(" ")}`}
          aria-hidden={k !== i}
          inert={k !== i}
        >
          <Escena id={d.escena} className="vitrina__escena" />
          <div className="vitrina__texto">
            <p className="vitrina__sobre">{d.sobre}</p>
            {k === 0 ? (
              <h1 className="vitrina__titulo">
                {d.titulo.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </h1>
            ) : (
              <h2 className="vitrina__titulo">
                {d.titulo.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </h2>
            )}
            <p className="vitrina__bajada">{d.texto}</p>
            <Link to={d.enlace} className="boton boton--rojo" viewTransition={conTransicion}>
              <span>{d.boton}</span>
              <Icono nombre="flecha" />
            </Link>
          </div>
        </div>
      ))}
      <button type="button" className="flecha-redonda vitrina__ir vitrina__ir--izq" onClick={() => ir(i - 1)} aria-label="Anterior">
        <Icono nombre="izquierda" />
      </button>
      <button type="button" className="flecha-redonda vitrina__ir vitrina__ir--der" onClick={() => ir(i + 1)} aria-label="Siguiente">
        <Icono nombre="derecha" />
      </button>
      <div className="puntos vitrina__puntos">
        {DIAPOSITIVAS.map((d, k) => (
          <button key={d.escena} type="button" aria-label={`Ir a ${d.titulo.join(" ")}`} aria-current={k === i} onClick={() => setI(k)} />
        ))}
      </div>
    </section>
  );
}

/* ---------- Las cuatro categorías ---------- */

function Categorias() {
  return (
    <section className="categorias" id="secciones" aria-label="Compra por categoría">
      {SECCIONES.map((s, i) => (
        <Link
          key={s.id}
          to={`/${s.id}`}
          className="categoria"
          data-revelar
          style={{ ["--retraso" as string]: `${i * 80}ms` }}
          viewTransition={conTransicion}
        >
          <Escena id={s.id} className="categoria__escena" />
          <span className="categoria__nombre">{s.nombre}</span>
          <span className="categoria__ver">
            Comprar <Icono nombre="flecha" />
          </span>
        </Link>
      ))}
    </section>
  );
}

/* ---------- Carrusel de productos con flechas y puntos ---------- */

function Carrusel({ lista, id }: { lista: Producto[]; id: string }) {
  const pista = useRef<HTMLDivElement>(null);
  const [paginas, setPaginas] = useState(1);
  const [pagina, setPagina] = useState(0);

  const medir = () => {
    const el = pista.current;
    if (!el) return;
    const n = Math.max(1, Math.round(el.scrollWidth / el.clientWidth));
    setPaginas(n);
    setPagina(Math.min(n - 1, Math.round(el.scrollLeft / el.clientWidth)));
  };
  useEffect(() => {
    medir();
    addEventListener("resize", medir);
    return () => removeEventListener("resize", medir);
  }, [lista]);

  const mover = (dir: number) => {
    const el = pista.current;
    if (!el) return;
    const fin = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
    if (dir > 0 && fin) el.scrollTo({ left: 0, behavior: "smooth" });
    else if (dir < 0 && el.scrollLeft < 8) el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
    else el.scrollBy({ left: dir * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="carrusel">
      <div className="carrusel__pista" id={id} ref={pista} onScroll={medir}>
        {lista.map((p, k) => (
          <TarjetaProducto key={p.id} producto={p} retraso={Math.min(k, 4) * 70} />
        ))}
      </div>
      {paginas > 1 && (
        <>
          <button type="button" className="flecha-redonda carrusel__ir carrusel__ir--izq" onClick={() => mover(-1)} aria-label="Anteriores" aria-controls={id}>
            <Icono nombre="izquierda" />
          </button>
          <button type="button" className="flecha-redonda carrusel__ir carrusel__ir--der" onClick={() => mover(1)} aria-label="Siguientes" aria-controls={id}>
            <Icono nombre="derecha" />
          </button>
          <div className="puntos carrusel__puntos" aria-hidden="true">
            {Array.from({ length: paginas }, (_, k) => (
              <span key={k} className={k === pagina ? "punto-activo" : ""} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- Destacados por tipo de prenda ---------- */

const PESTANAS: { nombre: string; tipos: string[]; enlace: string }[] = [
  { nombre: "Camisetas", tipos: ["Camiseta"], enlace: "/tienda?tipo=Camiseta" },
  { nombre: "Buzos", tipos: ["Buzo", "Sudadera"], enlace: "/tienda?tipo=Buzo,Sudadera" },
  { nombre: "Chaquetas", tipos: ["Chaqueta", "Chaleco"], enlace: "/tienda?tipo=Chaqueta,Chaleco" },
  { nombre: "Pantalones", tipos: ["Jeans", "Jogger", "Pantaloneta"], enlace: "/tienda?tipo=Jeans,Jogger,Pantaloneta" },
  { nombre: "Camisas", tipos: ["Camisa manga corta", "Camisa manga larga", "Blusa"], enlace: "/tienda?tipo=Camisa manga corta,Camisa manga larga,Blusa" },
  { nombre: "Gorras", tipos: ["Gorra", "Visera"], enlace: "/accesorios?tipo=Gorra,Visera" },
];

function Destacados() {
  const [t, setT] = useState(0);
  const pestana = PESTANAS[t];
  const lista = productos.filter((p) => pestana.tipos.includes(p.tipo)).sort(porNovedad);
  return (
    <section className="vitrina-productos" aria-labelledby="titulo-destacados">
      <h2 id="titulo-destacados" className="titulo-bloque" data-revelar>
        Lo más pedido
      </h2>
      <div className="pastillas" role="tablist" aria-label="Tipo de prenda">
        {PESTANAS.map((x, k) => (
          <button key={x.nombre} type="button" role="tab" className="pastilla" aria-selected={k === t} aria-controls="carrusel-destacados" onClick={() => setT(k)}>
            {x.nombre}
          </button>
        ))}
      </div>
      <div key={t} className="cambio-suave">
        <Carrusel lista={lista} id="carrusel-destacados" />
      </div>
      <div className="ver-todo">
        <Link to={pestana.enlace} className="boton boton--borde-rojo" viewTransition={conTransicion}>
          <span>Ver todo</span>
        </Link>
      </div>
    </section>
  );
}

/* ---------- Banner ancho de una sección y su carrusel ---------- */

function Banner({ seccion, frase }: { seccion: "dama" | "hombre" | "infantil" | "accesorios"; frase: string }) {
  const info = SECCIONES.find((s) => s.id === seccion)!;
  return (
    <Link to={`/${seccion}`} className="banner" data-revelar viewTransition={conTransicion}>
      <Escena id={seccion} className="banner__escena" />
      <span className="banner__texto">
        <span className="banner__titulo">{info.nombre}</span>
        <span className="banner__frase">{frase}</span>
        <span className="boton boton--rojo">
          <span>Comprar {info.nombre.toLowerCase()}</span>
          <Icono nombre="flecha" />
        </span>
      </span>
    </Link>
  );
}

function BloqueSeccion({ seccion, frase }: { seccion: "dama" | "hombre"; frase: string }) {
  const lista = productos.filter((p) => p.seccion === seccion).sort(porNovedad).slice(0, 10);
  return (
    <section className="bloque-seccion" aria-label={SECCIONES.find((s) => s.id === seccion)!.nombre}>
      <Banner seccion={seccion} frase={frase} />
      <div className="vitrina-productos vitrina-productos--pegada">
        <Carrusel lista={lista} id={`carrusel-${seccion}`} />
        <div className="ver-todo">
          <Link to={`/${seccion}`} className="boton boton--borde-rojo" viewTransition={conTransicion}>
            <span>Ver todo</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

function Dobles() {
  return (
    <section className="dobles" aria-label="Infantil y accesorios">
      <Banner seccion="infantil" frase="Para el colegio, el parque y el fin de semana." />
      <Banner seccion="accesorios" frase="Gorras, viseras, tulas y morrales." />
    </section>
  );
}

function LoNuevo() {
  const lista = productos.filter((p) => p.nuevo).sort(porNovedad);
  return (
    <section className="vitrina-productos" aria-labelledby="titulo-nuevo">
      <h2 id="titulo-nuevo" className="titulo-bloque" data-revelar>
        Recién llegado
      </h2>
      <Carrusel lista={lista} id="carrusel-nuevo" />
      <div className="ver-todo">
        <Link to="/tienda?orden=nuevo" className="boton boton--borde-rojo" viewTransition={conTransicion}>
          <span>Ver todo lo nuevo</span>
        </Link>
      </div>
    </section>
  );
}

/* ---------- Beneficios ---------- */

function Beneficios() {
  const lista: [Parameters<typeof Icono>[0]["nombre"], string, string][] = [
    ["bolsa", "Pide por WhatsApp", "Arma tu bolsa y envíanos el pedido con un toque."],
    ["pin", "Recoge en la tienda", `${tienda.direccion}, ${tienda.ciudad}.`],
    ["girar", "Cambios fáciles", "Si la talla no te queda, te la cambiamos."],
    ["check", "Compra segura", "Acordamos contigo el pago y la entrega."],
  ];
  return (
    <section className="beneficios" id="como-pedir" aria-label="Cómo comprar">
      {lista.map(([icono, t, d], k) => (
        <div key={t} className="beneficio" data-revelar style={{ ["--retraso" as string]: `${k * 80}ms` }}>
          <Icono nombre={icono} />
          <div>
            <h3>{t}</h3>
            <p>{d}</p>
          </div>
        </div>
      ))}
    </section>
  );
}

/* ---------- Tienda física ---------- */

function TiendaFisica() {
  const direccion = `${tienda.direccion}, ${tienda.ciudad}, Colombia`;
  const q = encodeURIComponent(direccion);
  return (
    <section className="visita" id="visitanos" aria-labelledby="titulo-visita">
      <div className="visita__mapa" data-revelar>
        {import.meta.env.VITE_ARTEFACTO ? (
          <a className="visita__sin-mapa" href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noreferrer">
            <Icono nombre="pin" />
            <span>Ver en Google Maps</span>
          </a>
        ) : (
          <iframe
            title={`Mapa: ${direccion}`}
            src={`https://maps.google.com/maps?q=${q}&z=16&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        )}
      </div>
      <div className="visita__info" data-revelar>
        <p className="sobretitulo">Tienda física</p>
        <h2 id="titulo-visita" className="titulo-grande">
          Visítanos
        </h2>
        <address>
          {tienda.direccion}
          <br />
          {tienda.ciudad}, Colombia
        </address>
        <p>Ven a medirte las prendas, toca las telas y llévate tu pinta el mismo día.</p>
        <div className="visita__botones">
          <a className="boton boton--rojo" href={`https://www.google.com/maps/dir/?api=1&destination=${q}`} target="_blank" rel="noreferrer">
            <Icono nombre="pin" />
            <span>Cómo llegar</span>
          </a>
          <a className="boton boton--borde-claro" href={`https://instagram.com/${tienda.instagram}`} target="_blank" rel="noreferrer">
            <IconoInstagram />
            <span>@{tienda.instagram}</span>
          </a>
          <a className="boton boton--wa" href={enlaceWhatsApp("Hola, Schuster. Quiero visitar la tienda.")} target="_blank" rel="noreferrer">
            <IconoWhatsApp className="icono" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  );
}

export default function Inicio() {
  useTitulo("", "Schuster, marca de ropa de Barranquilla: camisetas, buzos, jeans, joggers y accesorios para hombre, dama y niños. Pide por WhatsApp o visítanos.");
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" });
  }, [hash]);
  return (
    <>
      <Vitrina />
      <Categorias />
      <Destacados />
      <BloqueSeccion seccion="dama" frase="Cortes entallados, tops y joggers para moverte todo el día." />
      <LoNuevo />
      <Dobles />
      <BloqueSeccion seccion="hombre" frase="Básicos de algodón, chaquetas y jeans que combinan con todo." />
      <Beneficios />
      <TiendaFisica />
    </>
  );
}
