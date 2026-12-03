import type {
  CategorySale,
  DashboardData,
  Order,
  SalesChartSeries,
  SalesSeriesPoint,
} from "@/lib/types";

const categoryColors = [
  "#0f766e",
  "#f59e0b",
  "#7c8cf8",
  "#ee5f7a",
  "#22a699",
  "#94a3b8",
];

const weekdayFormatter = new Intl.DateTimeFormat("es-SV", {
  weekday: "short",
});

const monthFormatter = new Intl.DateTimeFormat("es-SV", {
  month: "short",
});

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function completedAmount(orders: Order[]) {
  return orders.reduce((sum, order) => sum + order.total, 0);
}

function ordersBetween(orders: Order[], start: Date, end: Date) {
  return orders.filter((order) => {
    const date = new Date(order.date);
    return date >= start && date < end;
  });
}

function dailyBuckets(orders: Order[], today: Date, days: number) {
  return Array.from({ length: days }, (_, index) => {
    const start = addDays(today, index - days + 1);
    const end = addDays(start, 1);
    const dayOrders = ordersBetween(orders, start, end);
    return {
      date: start,
      orders: dayOrders,
      revenue: completedAmount(dayOrders),
    };
  });
}

function weeklySeries(orders: Order[], today: Date): SalesSeriesPoint {
  const current = dailyBuckets(orders, today, 7);
  const previous = dailyBuckets(
    orders.filter((order) => new Date(order.date) < addDays(today, -6)),
    addDays(today, -7),
    7,
  );

  return {
    labels: current.map((item) =>
      weekdayFormatter.format(item.date).replace(".", ""),
    ),
    values: current.map((item) => item.revenue),
    previous: previous.map((item) => item.revenue),
  };
}

function monthSeries(orders: Order[], today: Date): SalesSeriesPoint {
  const current: number[] = [];
  const previous: number[] = [];

  for (let index = 0; index < 4; index += 1) {
    const start = addDays(today, -27 + index * 7);
    const end = addDays(start, 7);
    const previousStart = addDays(start, -28);
    const previousEnd = addDays(end, -28);

    current.push(completedAmount(ordersBetween(orders, start, end)));
    previous.push(
      completedAmount(ordersBetween(orders, previousStart, previousEnd)),
    );
  }

  return {
    labels: ["Sem 1", "Sem 2", "Sem 3", "Sem 4"],
    values: current,
    previous,
  };
}

function yearSeries(orders: Order[], today: Date): SalesSeriesPoint {
  const currentYear = today.getFullYear();
  const values = Array.from({ length: 12 }, (_, month) => {
    const start = new Date(currentYear, month, 1);
    const end = new Date(currentYear, month + 1, 1);
    return completedAmount(ordersBetween(orders, start, end));
  });
  const previous = Array.from({ length: 12 }, (_, month) => {
    const start = new Date(currentYear - 1, month, 1);
    const end = new Date(currentYear - 1, month + 1, 1);
    return completedAmount(ordersBetween(orders, start, end));
  });

  return {
    labels: Array.from({ length: 12 }, (_, month) =>
      monthFormatter.format(new Date(currentYear, month, 1)).replace(".", ""),
    ),
    values,
    previous,
  };
}

function emptySeries(): SalesChartSeries {
  return {
    semana: { labels: [], values: [0], previous: [0] },
    mes: { labels: [], values: [0], previous: [0] },
    ano: { labels: [], values: [0], previous: [0] },
  };
}

function buildCategorySales(orders: Order[]): CategorySale[] {
  const totals = new Map<string, number>();

  for (const order of orders) {
    for (const line of order.lines) {
      const fallback = order.lines.length
        ? order.total / order.lines.length
        : order.total;
      const amount = line.subtotal > 0 ? line.subtotal : fallback;
      totals.set(line.category, (totals.get(line.category) ?? 0) + amount);
    }
  }

  const total = Array.from(totals.values()).reduce(
    (sum, amount) => sum + amount,
    0,
  );

  if (!total) return [];

  const sorted = Array.from(totals.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const categories = sorted.map(([name, amount], index) => ({
    name,
    amount,
    value: Math.max(1, Math.round((amount / total) * 100)),
    color: categoryColors[index] ?? categoryColors[0],
  }));

  const covered = sorted.reduce((sum, [, amount]) => sum + amount, 0);
  if (total > covered) {
    categories.push({
      name: "Otras categorías",
      amount: total - covered,
      value: Math.max(1, Math.round(((total - covered) / total) * 100)),
      color: categoryColors[5] ?? "#94a3b8",
    });
  }

  return categories;
}

function percentageChange(current: number, previous: number) {
  if (previous <= 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
}

export function buildDashboard(orders: Order[]): DashboardData {
  const today = startOfDay(new Date());
  const completedOrders = orders.filter(
    (order) => order.status === "Completada",
  );
  const pendingOrders = orders.filter((order) => order.status === "Pendiente");
  const series = orders.length
    ? {
        semana: weeklySeries(completedOrders, today),
        mes: monthSeries(completedOrders, today),
        ano: yearSeries(completedOrders, today),
      }
    : emptySeries();

  const currentWeek = dailyBuckets(completedOrders, today, 7);
  const previousWeek = dailyBuckets(
    completedOrders.filter((order) => new Date(order.date) < addDays(today, -6)),
    addDays(today, -7),
    7,
  );

  const weeklyRevenue = currentWeek.reduce(
    (sum, day) => sum + day.revenue,
    0,
  );
  const previousWeeklyRevenue = previousWeek.reduce(
    (sum, day) => sum + day.revenue,
    0,
  );
  const weeklyOrders = currentWeek.reduce(
    (sum, day) => sum + day.orders.length,
    0,
  );
  const previousWeeklyOrders = previousWeek.reduce(
    (sum, day) => sum + day.orders.length,
    0,
  );
  const completedTotal = completedAmount(completedOrders);
  const averageTicket = completedOrders.length
    ? completedTotal / completedOrders.length
    : 0;
  const previousCompletedTotal = completedAmount(previousWeek.flatMap((day) => day.orders));
  const previousAverageTicket = previousWeeklyOrders
    ? previousCompletedTotal / previousWeeklyOrders
    : 0;

  return {
    series,
    categorySales: buildCategorySales(completedOrders),
    completedOrders,
    pendingOrders,
    weeklyRevenue,
    previousWeeklyRevenue,
    weeklyOrders,
    previousWeeklyOrders,
    averageTicket,
    previousAverageTicket,
    weeklySparkline: currentWeek.map((day) => day.revenue),
    orderSparkline: currentWeek.map((day) => day.orders.length),
    ticketSparkline: currentWeek.map((day) =>
      day.orders.length ? day.revenue / day.orders.length : 0,
    ),
  };
}

export function dashboardChanges(data: DashboardData) {
  return {
    revenue: percentageChange(
      data.weeklyRevenue,
      data.previousWeeklyRevenue,
    ),
    orders: percentageChange(data.weeklyOrders, data.previousWeeklyOrders),
    ticket: percentageChange(data.averageTicket, data.previousAverageTicket),
  };
}
