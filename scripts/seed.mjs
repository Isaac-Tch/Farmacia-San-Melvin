/**
 * Farmacia San Melvin · seed de datos demo en Supabase
 * ----------------------------------------------------------------------------
 * Requiere SUPABASE_SERVICE_ROLE_KEY (nunca la publiques en el navegador).
 *
 *   npm run seed
 *
 * El script es idempotente: actualiza roles, categorías, productos, usuarios y
 * proveedores existentes sin duplicarlos. No crea ventas; los pedidos reales
 * se generan desde /carrito.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { randomBytes, scryptSync } from "node:crypto";

import { createClient } from "@supabase/supabase-js";

function loadEnv() {
  for (const file of [".env.local", ".env"]) {
    try {
      const contents = readFileSync(resolve(process.cwd(), file), "utf8");
      for (const rawLine of contents.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith("#")) continue;
        const separator = line.indexOf("=");
        if (separator < 0) continue;
        const key = line.slice(0, separator).trim();
        let value = line.slice(separator + 1).trim();
        if (
          (value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))
        ) {
          value = value.slice(1, -1);
        }
        if (!(key in process.env)) process.env[key] = value;
      }
    } catch {
      // The file is optional; environment variables may already be present.
    }
  }
}

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

const categories = [
  {
    nombrecategoria: "Medicamentos",
    descripcion: "Alivio y bienestar con respaldo farmacéutico",
  },
  {
    nombrecategoria: "Vitaminas",
    descripcion: "Energía y defensas para tu día a día",
  },
  {
    nombrecategoria: "Dermocosmética",
    descripcion: "Rutinas que cuidan la piel de verdad",
  },
  {
    nombrecategoria: "Cuidado personal",
    descripcion: "Pequeños rituales para sentirte bien",
  },
  {
    nombrecategoria: "Botiquín y salud",
    descripcion: "Lo esencial para estar siempre preparado",
  },
  {
    nombrecategoria: "Ofertas",
    descripcion: "Precios especiales por tiempo limitado",
  },
];

const products = [
  {
    nombre: "Ibuprofeno 400 mg × 20 tabletas",
    slug: "ibuprofeno-400-mg-20-tabletas",
    descripcion:
      "Analgésico y antiinflamatorio para el alivio temporal de dolores de cabeza, musculares y malestar general. Presentación práctica para llevar contigo.",
    imagen_url: "/products/p1.jpg",
    precio: 3.85,
    existencia: 36,
    existencia_minima: 10,
    categoria: "Medicamentos",
  },
  {
    nombre: "Vitamina C + Zinc efervescente × 10",
    slug: "vitamina-c-zinc-efervescente-10",
    descripcion:
      "Combinación de vitamina C y zinc que contribuye al funcionamiento normal del sistema inmunológico. Sabor naranja y rápida disolución.",
    imagen_url: "/products/p2.jpg",
    precio: 6.75,
    existencia: 24,
    existencia_minima: 8,
    categoria: "Vitaminas",
  },
  {
    nombre: "Sérum facial con niacinamida 10% · 30 ml",
    slug: "serum-facial-niacinamida-10-30-ml",
    descripcion:
      "Sérum ligero que ayuda a afinar el poro, equilibrar la grasa y unificar el tono de la piel. Formulado para uso diario incluso en piel sensible.",
    imagen_url: "/products/p3.jpg",
    precio: 18.9,
    existencia: 18,
    existencia_minima: 6,
    categoria: "Dermocosmética",
  },
  {
    nombre: "Crema barrera reparadora · 50 ml",
    slug: "crema-barrera-reparadora-50-ml",
    descripcion:
      "Hidratación intensa y reparación de la barrera cutánea con ceramidas y escualano. Textura rica de rápida absorción, sin fragancia.",
    imagen_url: "/products/p4.jpg",
    precio: 21.5,
    existencia: 12,
    existencia_minima: 6,
    categoria: "Dermocosmética",
  },
  {
    nombre: "Hidratante facial con ceramidas · 236 ml",
    slug: "hidratante-facial-ceramidas-236-ml",
    descripcion:
      "La hidratación diaria que tu piel necesita. Ayuda a restaurar la barrera natural y mantener la piel suave y cómoda durante 24 horas.",
    imagen_url: "/products/p5.jpg",
    precio: 16.4,
    existencia: 27,
    existencia_minima: 8,
    categoria: "Dermocosmética",
  },
  {
    nombre: "Crema corporal de avena · 200 ml",
    slug: "crema-corporal-avena-200-ml",
    descripcion:
      "Tratamiento corporal sin fragancia con avena coloidal para calmar, nutrir y proteger la piel seca o reactiva de toda la familia.",
    imagen_url: "/products/p6-new.jpg",
    precio: 11.2,
    existencia: 32,
    existencia_minima: 10,
    categoria: "Cuidado personal",
  },
  {
    nombre: "Multivitamínico adulto · 30 cápsulas",
    slug: "multivitaminico-adulto-30-capsulas",
    descripcion:
      "Una fórmula completa de vitaminas y minerales que complementa tu alimentación y te acompaña en los días de mayor exigencia.",
    imagen_url: "/products/p7.jpg",
    precio: 14.75,
    existencia: 40,
    existencia_minima: 12,
    categoria: "Vitaminas",
  },
  {
    nombre: "Kit de protección respiratoria KN95 × 10",
    slug: "kit-proteccion-respiratoria-kn95-10",
    descripcion:
      "Mascarillas de alta eficiencia con ajuste ergonómico y filtro de cinco capas. Ideales para espacios cerrados, viajes y consultas.",
    imagen_url: "/products/p10.jpg",
    precio: 5.9,
    existencia: 7,
    existencia_minima: 15,
    categoria: "Botiquín y salud",
  },
  {
    nombre: "Calcio + magnesio + zinc · 60 tabletas",
    slug: "calcio-magnesio-zinc-60-tabletas",
    descripcion:
      "Fórmula mineral de soporte para huesos, músculos y sistema inmunológico. Una ayuda práctica para complementar tu bienestar diario.",
    imagen_url: "/products/p11.jpg",
    precio: 13.8,
    existencia: 22,
    existencia_minima: 8,
    categoria: "Vitaminas",
  },
  {
    nombre: "Ritual glow: limpieza + sérum + hidratación",
    slug: "ritual-glow-limpieza-serum-hidratacion",
    descripcion:
      "Tres pasos esenciales para una piel luminosa: limpiador suave, sérum nutritivo e hidratante de acabado ligero. Set de edición limitada.",
    imagen_url: "/products/p12.jpg",
    precio: 39.9,
    existencia: 9,
    existencia_minima: 5,
    categoria: "Dermocosmética",
  },
  {
    nombre: "Vitamina D3 2000 UI · 60 cápsulas",
    slug: "vitamina-d3-2000-ui-60-capsulas",
    descripcion:
      "Vitamina D3 de alta biodisponibilidad que contribuye al mantenimiento de huesos y dientes normales y al funcionamiento del sistema inmunitario.",
    imagen_url: "/products/p7.jpg",
    precio: 9.9,
    existencia: 29,
    existencia_minima: 10,
    categoria: "Vitaminas",
  },
  {
    nombre: "Protector solar facial SPF 50 · 50 ml",
    slug: "protector-solar-facial-spf-50-50-ml",
    descripcion:
      "Protección diaria de amplio espectro para todo tipo de piel. Acabado invisible, sin residuo blanco y compatible con maquillaje.",
    imagen_url: "/products/p12.jpg",
    precio: 17.25,
    existencia: 15,
    existencia_minima: 6,
    categoria: "Dermocosmética",
  },
];

const users = [
  {
    nombre: "Julio César Mendoza",
    correo: "admin@sanmelvin.com",
    contrasena: "admin123",
    rol: "Administrador",
    telefono: "+503 2250-1100",
  },
  {
    nombre: "Andrea Molina",
    correo: "cliente@sanmelvin.com",
    contrasena: "cliente123",
    rol: "Cliente",
    telefono: "+503 7000-1100",
  },
];

const suppliers = [
  {
    nombre: "Distribuidora FarmaVida El Salvador",
    contacto: "María Luisa Torres",
    telefono: "+503 2250-2200",
    correo: "ventas@farmavida.sv",
    direccion: "San Salvador, El Salvador",
  },
  {
    nombre: "Laboratorios Centroamericanos",
    contacto: "Carlos Ríos",
    telefono: "+503 2250-3300",
    correo: "pedidos@labcentroamericanos.sv",
    direccion: "Santa Ana, El Salvador",
  },
  {
    nombre: "Natural Care El Salvador",
    contacto: "Sofía Delgado",
    telefono: "+503 2250-4400",
    correo: "contacto@naturalcare.sv",
    direccion: "San Miguel, El Salvador",
  },
];

async function upsert(table, rows, onConflict) {
  const { error } = await supabase
    .from(table)
    .upsert(rows, { onConflict });

  if (error) {
    throw new Error(`${table}: ${error.message}`);
  }
  console.log(`   ✓ ${rows.length} registros en ${table}`);
}

loadEnv();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error(
    "\n✗ Faltan variables de entorno.\n" +
      "  Configura NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY en .env.local.\n",
  );
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  console.log("\n🌿 Farmacia San Melvin · seed de Supabase\n");

  await upsert(
    "roles",
    [
      { nombre_rol: "Administrador", descripcion: "Acceso completo al panel" },
      { nombre_rol: "Cliente", descripcion: "Compra y consulta de pedidos" },
    ],
    "nombre_rol",
  );

  await upsert("categoria", categories, "nombrecategoria");
  await upsert("proveedores", suppliers, "nombre");

  const { data: roleRows, error: roleError } = await supabase
    .from("roles")
    .select("id_rol,nombre_rol");
  if (roleError) throw new Error(roleError.message);

  const { data: categoryRows, error: categoryError } = await supabase
    .from("categoria")
    .select("id_categoria,nombrecategoria");
  if (categoryError) throw new Error(categoryError.message);

  const roleByName = new Map(
    (roleRows ?? []).map((role) => [role.nombre_rol, Number(role.id_rol)]),
  );
  const categoryByName = new Map(
    (categoryRows ?? []).map((category) => [
      category.nombrecategoria,
      Number(category.id_categoria),
    ]),
  );

  const userRows = users.map((user) => ({
    nombre: user.nombre,
    correo: user.correo,
    contrasena: hashPassword(user.contrasena),
    telefono: user.telefono,
    id_rol: roleByName.get(user.rol),
    estado: true,
  }));

  await upsert("usuario", userRows, "correo");

  const productRows = products.map((product) => ({
    nombre: product.nombre,
    slug: product.slug,
    descripcion: product.descripcion,
    imagen_url: product.imagen_url,
    precio: product.precio,
    existencia: product.existencia,
    existencia_minima: product.existencia_minima,
    id_categoria: categoryByName.get(product.categoria),
    estado: true,
  }));

  await upsert("producto", productRows, "slug");

  const { count: productCount } = await supabase
    .from("producto")
    .select("id_producto", { count: "exact", head: true });

  console.log("\n✅ Seed completado.");
  console.log(`   Catálogo disponible: ${productCount ?? products.length} productos.`);
  console.log("   Admin:   admin@sanmelvin.com / admin123");
  console.log("   Cliente: cliente@sanmelvin.com / cliente123\n");
}

main().catch((error) => {
  console.error("\n✗ Error durante el seed:", error.message);
  console.error(
    "  Verifica que hayas ejecutado supabase/schema.sql y que la service role sea correcta.\n",
  );
  process.exit(1);
});
