"use client";

import { useId, useMemo, useState } from "react";

import { Icon } from "@/components/ui/icons";
import { formatPrice } from "@/lib/format";

type RangeKey = "semana" | "mes" | "ano";

type Dataset = {
  labels: string[];
  values: number[];
  previous: number[];
};

const datasets: Record<RangeKey, Dataset> = {
  semana: {
    labels: ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"],
    values: [980, 1240, 1080, 1560, 1720, 2110, 1840],
    previous: [820, 1040, 980, 1310, 1480, 1770, 1600],
  },
  mes: {
    labels: ["Sem 1", "Sem 2", "Sem 3", "Sem 4"],
    values: [7800, 8640, 9120, 10530],
    previous: [6900, 7720, 8410, 9360],
  },
  ano: {
    labels: [
      "Ene",
      "Feb",
      "Mar",
      "Abr",
      "May",
      "Jun",
      "Jul",
      "Ago",
      "Sep",
      "Oct",
      "Nov",
      "Dic",
    ],
    values: [
      24800, 27100, 25900, 30200, 31800, 29400, 33700, 35200, 36900, 34100,
      39500, 41200,
    ],
    previous: [
      22100, 24400, 23200, 27800, 29100, 27600, 30900, 31800, 33400, 31200,
      35800, 37400,
    ],
  },
};

const rangeLabels: Record<RangeKey, string> = {
  semana: "Esta semana",
  mes: "Este mes",
  ano: "Este año",
};

const W = 620;
const H = 248;
const LEFT = 46;
const RIGHT = 614;
const TOP = 16;
const BOTTOM = 198;

function smoothPath(points: { x: number; y: number }[]) {
  return points.reduce((path, point, index) => {
    if (index === 0) return `M ${point.x} ${point.y}`;
    const previous = points[index - 1];
    const control = (previous.x + point.x) / 2;

    return `${path} C ${control} ${previous.y}, ${control} ${point.y}, ${point.x} ${point.y}`;
  }, "");
}

export function SalesChart() {
  const [range, setRange] = useState<RangeKey>("semana");
  const [hovered, setHovered] = useState<number | null>(null);
  const gradientId = useId().replaceAll(":", "");
  const data = datasets[range];

  const { points, previousPoints, ticks } = useMemo(() => {
    const rawMax = Math.max(...data.values, ...data.previous);
    const roughStep = Math.max(rawMax / 4, 1);
    const magnitude = 10 ** Math.floor(Math.log10(roughStep));
    const normalized = roughStep / magnitude;
    const niceFactors = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
    const factor = niceFactors.find((item) => normalized <= item) ?? 10;
    const step = factor * magnitude;
    const roundedMax = step * 4;
    const xFor = (index: number) =>
      LEFT + (index * (RIGHT - LEFT)) / Math.max(data.values.length - 1, 1);
    const yFor = (value: number) =>
      BOTTOM - (value / roundedMax) * (BOTTOM - TOP);

    return {
      points: data.values.map((value, index) => ({
        x: xFor(index),
        y: yFor(value),
      })),
      previousPoints: data.previous.map((value, index) => ({
        x: xFor(index),
        y: yFor(value),
      })),
      ticks: Array.from({ length: 5 }, (_, index) => {
        const value = step * index;
        return { value, y: yFor(value) };
      }).reverse(),
    };
  }, [data]);

  const total = data.values.reduce((sum, value) => sum + value, 0);
  const previousTotal = data.previous.reduce((sum, value) => sum + value, 0);
  const change = ((total - previousTotal) / previousTotal) * 100;
  const areaPath = `${smoothPath(points)} L ${points.at(-1)?.x ?? RIGHT} ${BOTTOM} L ${points[0]?.x ?? LEFT} ${BOTTOM} Z`;
  const activeIndex = hovered ?? data.values.length - 1;
  const activePoint = points[activeIndex];

  const handlePointer = (event: React.PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * W;
    const ratio = (x - LEFT) / (RIGHT - LEFT);
    const index = Math.round(ratio * (data.values.length - 1));
    setHovered(Math.min(data.values.length - 1, Math.max(0, index)));
  };

  return (
    <div className="flex h-full flex-col rounded-2xl border border-line bg-white p-4 shadow-[0_2px_10px_rgba(11,47,74,0.025)] sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-[13px] font-extrabold text-navy">
            Rendimiento de ventas
          </h2>
          <p className="mt-1 text-[9px] text-muted">
            Ingresos netos y comparación con el periodo anterior.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-0.5 rounded-full bg-[#f3f7f7] p-1">
          {(Object.keys(datasets) as RangeKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setRange(key);
                setHovered(null);
              }}
              className={`rounded-full px-2.5 py-1.5 text-[8.5px] font-bold transition ${
                range === key
                  ? "bg-white text-navy shadow-sm"
                  : "text-muted hover:text-navy"
              }`}
            >
              {key === "semana" ? "7 días" : key === "mes" ? "30 días" : "12 meses"}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-x-4 gap-y-1">
        <p className="text-[26px] font-extrabold leading-none tracking-tight text-navy">
          {formatPrice(total)}
        </p>
        <span
          className={`mb-0.5 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[8.5px] font-extrabold ${
            change >= 0
              ? "bg-mint text-brand-deep"
              : "bg-coral-soft text-coral"
          }`}
        >
          <Icon name="trending-up" size={10} />
          {change >= 0 ? "+" : ""}
          {change.toFixed(1)}%
        </span>
        <span className="mb-0.5 text-[8.5px] text-muted">
          vs. {formatPrice(previousTotal)}
        </span>
        <span className="mb-0.5 ml-auto rounded-full bg-[#f3f7f7] px-2 py-1 text-[8px] font-bold text-muted">
          {rangeLabels[range]}
        </span>
      </div>

      <div className="relative mt-3 flex-1">
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-xl bg-navy px-2.5 py-2 text-white shadow-lg"
          style={{
            left: `${Math.min(90, Math.max(10, ((activePoint?.x ?? LEFT) / W) * 100))}%`,
          }}
        >
          <p className="text-[7.5px] font-semibold text-white/55">
            {data.labels[activeIndex]}
          </p>
          <p className="mt-0.5 text-[10px] font-extrabold">
            {formatPrice(data.values[activeIndex])}
          </p>
          <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-navy" />
        </div>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`Gráfico de ventas de ${rangeLabels[range].toLowerCase()}`}
          className="h-[206px] w-full touch-none select-none sm:h-[224px]"
          onPointerMove={handlePointer}
          onPointerLeave={() => setHovered(null)}
        >
          <defs>
            <linearGradient id={`${gradientId}-area`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f766e" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#0f766e" stopOpacity="0" />
            </linearGradient>
          </defs>

          {ticks.map((tick) => (
            <g key={tick.value}>
              <line
                x1={LEFT}
                x2={RIGHT}
                y1={tick.y}
                y2={tick.y}
                stroke="#e9efed"
                strokeDasharray="3 5"
              />
              <text
                x={LEFT - 8}
                y={tick.y + 3}
                textAnchor="end"
                fill="#8d9b9f"
                fontSize="8"
                fontWeight="600"
              >
                {tick.value >= 1000
                  ? `$${
                      Number.isInteger(tick.value / 1000)
                        ? tick.value / 1000
                        : (tick.value / 1000).toFixed(1)
                    }k`
                  : `$${Math.round(tick.value)}`}
              </text>
            </g>
          ))}

          <path
            d={smoothPath(previousPoints)}
            fill="none"
            stroke="#c8d4d2"
            strokeWidth="1.6"
            strokeDasharray="4 5"
          />
          <path d={areaPath} fill={`url(#${gradientId}-area)`} />
          <path
            d={smoothPath(points)}
            fill="none"
            stroke="#0f766e"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {points.map((point, index) => (
            <g key={data.labels[index]}>
              {index === activeIndex ? (
                <>
                  <line
                    x1={point.x}
                    x2={point.x}
                    y1={TOP}
                    y2={BOTTOM}
                    stroke="#0f766e"
                    strokeOpacity="0.18"
                    strokeDasharray="3 4"
                  />
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r="5"
                    fill="white"
                    stroke="#0f766e"
                    strokeWidth="2.4"
                  />
                </>
              ) : null}
              <circle
                cx={point.x}
                cy={point.y}
                r="8"
                fill="transparent"
                className="cursor-pointer"
                onPointerEnter={() => setHovered(index)}
              />
              <text
                x={point.x}
                y={H - 26}
                textAnchor="middle"
                fill={index === activeIndex ? "#0b2f4a" : "#8d9b9f"}
                fontSize="8.5"
                fontWeight={index === activeIndex ? "800" : "600"}
              >
                {data.labels[index]}
              </text>
            </g>
          ))}
        </svg>

        <div className="mt-0 flex items-center justify-between gap-3 px-1">
          <span className="flex items-center gap-1.5 text-[8px] font-semibold text-muted">
            <span className="h-1.5 w-4 rounded-full bg-brand" />
            Ventas actuales
          </span>
          <span className="flex items-center gap-1.5 text-[8px] font-semibold text-muted">
            <span className="h-0.5 w-4 rounded-full bg-[#c8d4d2]" />
            Periodo anterior
          </span>
          <span className="hidden items-center gap-1 text-[8px] font-semibold text-muted sm:flex">
            <Icon name="clock" size={10} />
            Actualizado hace 5 min
          </span>
        </div>
      </div>
    </div>
  );
}
