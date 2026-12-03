import { Icon } from "@/components/ui/icons";

type RatingProps = {
  value: number;
  count?: number;
  className?: string;
  size?: number;
};

export function Rating({ value, count, className = "", size = 11 }: RatingProps) {
  const stars = Array.from({ length: 5 }, (_, index) => index < Math.round(value));

  return (
    <span className={`flex items-center gap-1 ${className}`}>
      <span className="flex items-center gap-0.5 text-gold" aria-hidden="true">
        {stars.map((filled, index) => (
          <Icon key={index} name="star" size={size} filled={filled} />
        ))}
      </span>
      <span className="text-[13px] font-bold text-navy">{value.toFixed(1)}</span>
      {typeof count === "number" ? (
        <span className="text-[13px] font-medium text-muted">({count})</span>
      ) : null}
    </span>
  );
}
