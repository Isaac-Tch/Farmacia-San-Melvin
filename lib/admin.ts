import { getSupabase, getSupabaseAdmin } from "@/lib/supabase";
import type {
  AdminCategory,
  AdminRole,
  AdminUser,
  Supplier,
} from "@/lib/types";

type CategoryRow = {
  id_categoria: number;
  nombrecategoria: string;
  descripcion: string | null;
  estado: boolean | null;
};

type ProductCategoryRow = {
  id_producto: number;
  id_categoria: number;
  imagen_url: string | null;
};

type SupplierRow = {
  id_proveedor: number;
  nombre: string;
  telefono: string | null;
  correo: string | null;
  direccion: string | null;
  estado: boolean | null;
};

type RoleRelation =
  | { nombre_rol: string }
  | { nombre_rol: string }[]
  | null;

type UserRow = {
  id_usuario: number;
  nombre: string;
  correo: string;
  fecha_registro: string | null;
  id_rol: number | null;
  roles?: RoleRelation;
};

type RoleRow = {
  id_rol: number;
  nombre_rol: string;
};

function relationValue<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

function client() {
  return getSupabaseAdmin() ?? getSupabase();
}

export async function getAdminCategories(): Promise<AdminCategory[]> {
  const supabase = client();
  if (!supabase) return [];

  const [categoriesResponse, productsResponse] = await Promise.all([
    supabase
      .from("categoria")
      .select("id_categoria,nombrecategoria,descripcion,estado")
      .order("id_categoria", { ascending: true }),
    supabase
      .from("producto")
      .select("id_producto,id_categoria,imagen_url")
      .limit(1000),
  ]);

  if (categoriesResponse.error || !categoriesResponse.data) return [];

  const products = (productsResponse.data ?? []) as ProductCategoryRow[];

  return (categoriesResponse.data as CategoryRow[]).map((row) => {
    const categoryProducts = products.filter(
      (product) => Number(product.id_categoria) === Number(row.id_categoria),
    );

    return {
      id: Number(row.id_categoria),
      name: row.nombrecategoria,
      slug: row.nombrecategoria
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, ""),
      description:
        row.descripcion ?? "Cuidado y bienestar para toda la familia.",
      image: categoryProducts.find((product) => product.imagen_url)?.imagen_url
        || "/products/p1.jpg",
      active: row.estado !== false,
      productCount: categoryProducts.length,
    };
  });
}

export async function getAdminSuppliers(): Promise<Supplier[]> {
  const supabase = client();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("proveedores")
    .select("id_proveedor,nombre,telefono,correo,direccion,estado")
    .order("id_proveedor", { ascending: true });

  if (error || !data) return [];

  return (data as SupplierRow[]).map((row) => ({
    id: Number(row.id_proveedor),
    name: row.nombre,
    phone: row.telefono ?? "",
    email: row.correo ?? "",
    address: row.direccion ?? "",
    active: row.estado !== false,
  }));
}

export async function getAdminRoles(): Promise<AdminRole[]> {
  const supabase = client();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("roles")
    .select("id_rol,nombre_rol")
    .order("id_rol", { ascending: true });

  if (error || !data) return [];

  return (data as RoleRow[]).map((row) => ({
    id: Number(row.id_rol),
    name: row.nombre_rol,
  }));
}

export async function getAdminUsers(): Promise<AdminUser[]> {
  const supabase = client();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("usuario")
    .select("id_usuario,nombre,correo,fecha_registro,id_rol,roles(nombre_rol)")
    .order("id_usuario", { ascending: true })
    .limit(500);

  if (error || !data) return [];

  return (data as unknown as UserRow[]).map((row) => {
    const role = relationValue(row.roles);

    return {
      id: Number(row.id_usuario),
      name: row.nombre,
      email: row.correo,
      roleId: Number(row.id_rol ?? 1),
      role: role?.nombre_rol ?? "Cliente",
      registeredAt: row.fecha_registro ?? "",
    };
  });
}
