export type Category = {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string;
};

export type Product = {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string;
  price: number;
  oldPrice?: number;
  stock: number;
  minStock: number;
  categoryId: number;
  category: string;
  categorySlug: string;
  rating: number;
  reviewCount: number;
  badge?: string;
  isNew?: boolean;
  size?: string;
  ingredients?: string;
  usage?: string;
};

export type CartItem = {
  id: number;
  slug: string;
  name: string;
  image: string;
  price: number;
  stock: number;
  quantity: number;
};

export type SessionUser = {
  id: number;
  name: string;
  email: string;
  role: "Administrador" | "Cliente";
};

export type OrderStatus =
  | "Pendiente"
  | "Preparando"
  | "Enviado"
  | "Entregado"
  | "Cancelado";

export type Order = {
  id: number;
  number: string;
  customer: string;
  email: string;
  date: string;
  total: number;
  status: OrderStatus;
  paymentMethod: string;
  delivery: string;
  items: number;
};

export type Review = {
  id: number;
  productId: number;
  productName: string;
  productSlug: string;
  userId: number;
  userName: string;
  rating: number;
  comment: string;
  date: string;
};

export type AdminMetric = {
  label: string;
  value: string;
  change: string;
  trend: "up" | "down";
  helper: string;
  tone: "teal" | "violet" | "amber" | "coral";
  sparkline: number[];
};

export type CartLineInput = {
  productId: number;
  slug: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
};
