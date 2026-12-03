export type Category = {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string;
  active?: boolean;
};

export type AdminCategory = Category & {
  productCount: number;
  active: boolean;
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

export type OrderStatus = "Pendiente" | "Completada";
export type PaymentStatus = "Pendiente" | "Completado";

export type OrderLine = {
  productId: number;
  productName: string;
  category: string;
  quantity: number;
  subtotal: number;
};

export type Order = {
  id: number;
  number: string;
  customer: string;
  email: string;
  date: string;
  total: number;
  status: OrderStatus;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  delivery: string;
  items: number;
  lines: OrderLine[];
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

export type Supplier = {
  id: number;
  name: string;
  phone: string;
  email: string;
  address: string;
  active: boolean;
};

export type AdminRole = {
  id: number;
  name: string;
};

export type AdminUser = {
  id: number;
  name: string;
  email: string;
  roleId: number;
  role: string;
  registeredAt: string;
};

export type StockAlert = {
  id: number;
  productId: number;
  productName: string;
  productImage: string;
  currentStock: number;
  minStock: number;
  alertStock: number;
  alertMinStock: number;
  status: string;
  date: string;
};

export type SalesSeriesPoint = {
  labels: string[];
  values: number[];
  previous: number[];
};

export type SalesChartSeries = Record<
  "semana" | "mes" | "ano",
  SalesSeriesPoint
>;

export type CategorySale = {
  name: string;
  value: number;
  color: string;
  amount: number;
};

export type DashboardData = {
  series: SalesChartSeries;
  categorySales: CategorySale[];
  completedOrders: Order[];
  pendingOrders: Order[];
  weeklyRevenue: number;
  previousWeeklyRevenue: number;
  weeklyOrders: number;
  previousWeeklyOrders: number;
  averageTicket: number;
  previousAverageTicket: number;
  weeklySparkline: number[];
  orderSparkline: number[];
  ticketSparkline: number[];
};
