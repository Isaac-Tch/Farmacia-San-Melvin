import type { SVGProps } from "react";

export type IconName =
  | "search"
  | "cart"
  | "bag"
  | "user"
  | "pin"
  | "chevron-down"
  | "chevron-left"
  | "chevron-right"
  | "arrow-right"
  | "arrow-up-right"
  | "heart"
  | "star"
  | "plus"
  | "minus"
  | "trash"
  | "menu"
  | "close"
  | "truck"
  | "shield"
  | "clock"
  | "phone"
  | "mail"
  | "credit-card"
  | "check"
  | "check-circle"
  | "alert"
  | "package"
  | "chart"
  | "grid"
  | "pill"
  | "leaf"
  | "sparkles"
  | "calendar"
  | "bell"
  | "logout"
  | "settings"
  | "users"
  | "boxes"
  | "trending-up"
  | "trending-down"
  | "info"
  | "download"
  | "eye"
  | "eye-off"
  | "lock"
  | "home"
  | "tag"
  | "gift"
  | "filter"
  | "instagram"
  | "facebook"
  | "tiktok"
  | "headset"
  | "whatsapp"
  | "stethoscope"
  | "award"
  | "map"
  | "edit"
  | "help"
  | "external";

type IconProps = SVGProps<SVGSVGElement> & {
  name: IconName;
  size?: number;
  filled?: boolean;
};

const paths: Record<IconName, React.ReactNode> = {
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.2-3.2" />
    </>
  ),
  cart: (
    <>
      <path d="M3 4h2l2.4 10.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 1.9-1.4L21 8H6" />
      <circle cx="9.5" cy="20" r="1.2" />
      <circle cx="17.5" cy="20" r="1.2" />
    </>
  ),
  bag: (
    <>
      <path d="M5 8h14l-1 12H6L5 8Z" />
      <path d="M9 9V6a3 3 0 0 1 6 0v3" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
    </>
  ),
  pin: (
    <>
      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m15 18-6-6 6-6" />,
  "chevron-right": <path d="m9 18 6-6-6-6" />,
  "arrow-right": (
    <>
      <path d="M4 12h16" />
      <path d="m14 6 6 6-6 6" />
    </>
  ),
  "arrow-up-right": (
    <>
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </>
  ),
  heart: <path d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0L12 5.8l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.5a5.5 5.5 0 0 0 0-7.8Z" />,
  star: <path d="m12 2.8 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.4l6.2-.9L12 2.8Z" />,
  plus: (
    <>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </>
  ),
  minus: <path d="M5 12h14" />,
  trash: (
    <>
      <path d="M4 7h16" />
      <path d="m9 7 .7-3h4.6l.7 3" />
      <path d="M6 7l1 14h10l1-14" />
      <path d="M10 11v6M14 11v6" />
    </>
  ),
  menu: (
    <>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </>
  ),
  close: (
    <>
      <path d="m6 6 12 12M18 6 6 18" />
    </>
  ),
  truck: (
    <>
      <path d="M3 6h11v11H3z" />
      <path d="M14 10h4l3 3v4h-7z" />
      <circle cx="7" cy="19" r="1.8" />
      <circle cx="18" cy="19" r="1.8" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 5 6v5c0 4.8 3.2 8.2 7 10 3.8-1.8 7-5.2 7-10V6l-7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  phone: <path d="M7 3H5a2 2 0 0 0-2 2c0 8.8 7.2 16 16 16a2 2 0 0 0 2-2v-2l-4-1.5-1.5 2A13 13 0 0 1 6.5 8.5l2-1.5L7 3Z" />,
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 7 8.5 6 8.5-6" />
    </>
  ),
  "credit-card": (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="2" />
      <path d="M3 10h18M7 15h3" />
    </>
  ),
  check: <path d="m5 12 4.5 4.5L19 7" />,
  "check-circle": (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12 2.7 2.7L16.5 9" />
    </>
  ),
  alert: (
    <>
      <path d="M10.3 4.2 2.8 18a2 2 0 0 0 1.8 3h14.8a2 2 0 0 0 1.8-3L13.7 4.2a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4M12 17h.01" />
    </>
  ),
  package: (
    <>
      <path d="m12 3 9 5v8l-9 5-9-5V8l9-5Z" />
      <path d="m3.5 8.3 8.5 5 8.5-5M12 13.5V21" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
    </>
  ),
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  pill: (
    <>
      <path d="M8.5 3.5a5 5 0 0 1 7 7l-5 5a5 5 0 0 1-7-7l5-5Z" />
      <path d="m6 6 10 10" />
    </>
  ),
  leaf: (
    <>
      <path d="M20 4c-9 0-15 3-15 9 0 3 2 5 5 5 6 0 9-6 10-14Z" />
      <path d="M4 21c2-5 6-9 12-12" />
    </>
  ),
  sparkles: (
    <>
      <path d="m12 3 1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3Z" />
      <path d="m19 14 .7 2.3L22 17l-2.3.7L19 20l-.7-2.3L16 17l2.3-.7L19 14ZM5 14l.7 1.8L7.5 16l-1.8.7L5 18.5l-.7-1.8L2.5 16l1.8-.2L5 14Z" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="4.5" width="18" height="16.5" rx="2" />
      <path d="M7 2.5v4M17 2.5v4M3 9h18" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
    </>
  ),
  logout: (
    <>
      <path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1A1.7 1.7 0 0 0 9 4.6 1.7 1.7 0 0 0 10 3v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M17.5 14.2A6.5 6.5 0 0 1 22 20" />
    </>
  ),
  boxes: (
    <>
      <path d="m12 2 8 4.5-8 4.5-8-4.5L12 2Z" />
      <path d="M4 6.5V15l8 4.5 8-4.5V6.5M12 11v8.5" />
    </>
  ),
  "trending-up": (
    <>
      <path d="m3 17 6-6 4 4 8-8" />
      <path d="M15 7h6v6" />
    </>
  ),
  "trending-down": (
    <>
      <path d="m3 7 6 6 4-4 8 8" />
      <path d="M15 17h6v-6" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  download: (
    <>
      <path d="M12 3v12M7 10l5 5 5-5" />
      <path d="M4 21h16" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.8" />
    </>
  ),
  "eye-off": (
    <>
      <path d="m3 3 18 18M10.6 6A9.8 9.8 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16.6 16.6 0 0 1-2.2 3M6.2 6.7A16.5 16.5 0 0 0 2.5 12S6 18.5 12 18.5c1 0 1.9-.2 2.8-.5" />
      <path d="M10.1 10.1a2.8 2.8 0 0 0 3.8 3.8" />
    </>
  ),
  lock: (
    <>
      <rect x="4.5" y="10" width="15" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
    </>
  ),
  home: (
    <>
      <path d="m3 11 9-8 9 8" />
      <path d="M5 9.5V21h14V9.5M9.5 21v-6h5v6" />
    </>
  ),
  tag: (
    <>
      <path d="M20.5 13.5 12 22l-9-9 8.5-8.5H20v9Z" />
      <circle cx="16" cy="8" r="1.2" />
    </>
  ),
  gift: (
    <>
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M5 12v9h14v-9M12 8v13" />
      <path d="M12 8c-4 0-5-1-5-2.5S8.5 3 10 4c1.3.8 2 4 2 4Zm0 0c4 0 5-1 5-2.5S15.5 3 14 4c-1.3.8-2 4-2 4Z" />
    </>
  ),
  filter: (
    <>
      <path d="M4 6h16M7 12h10M10 18h4" />
    </>
  ),
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.3 6.7h.01" />
    </>
  ),
  facebook: <path d="M14 21v-8h3l.5-3.5H14V7.2c0-1 .3-1.7 1.8-1.7H18V2.4c-.4-.1-1.6-.2-3-.2-3 0-5 1.8-5 5.1v2.2H7V13h3v8h4Z" />,
  tiktok: (
    <path d="M16.7 3c.3 2 1.6 3.4 3.7 3.7v2.6c-1.3.1-2.5-.2-3.7-.9v6.2c0 3.2-2.3 5.4-5.3 5.4-2.9 0-5.2-2.1-5.2-5.1 0-3 2.4-5.1 5.5-5.1.3 0 .6 0 .9.1v2.8c-.3-.1-.6-.2-.9-.2-1.5 0-2.6 1-2.6 2.4 0 1.4 1.1 2.4 2.5 2.4 1.5 0 2.6-1 2.6-2.7V3h2.5Z" />
  ),
  headset: (
    <>
      <path d="M4 13v-2a8 8 0 0 1 16 0v2" />
      <path d="M4 13h3v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-6ZM20 13h-3v6a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-6Z" />
      <path d="M17 20a4 4 0 0 1-4 3h-2" />
    </>
  ),
  whatsapp: (
    <>
      <path d="M21 11.6a9 9 0 0 1-13.4 7.9L3 21l1.6-4.5A9 9 0 1 1 21 11.6Z" />
      <path d="M8.5 8.3c.2-.5.4-.5.7-.5h.5c.2 0 .4 0 .5.4l.7 1.7c.1.3 0 .5-.1.7l-.6.7c-.2.2-.2.4-.1.6.4.8 1.6 2 2.8 2.5.3.1.5.1.7-.1l.8-.9c.2-.2.4-.2.6-.1l1.7.8c.3.1.4.2.4.4 0 .2 0 1.1-.5 1.7-.4.6-1.2.9-2 .9-1.7 0-4.2-1.1-5.8-2.7-1.2-1.2-2.1-2.8-2.1-4.3 0-.9.4-1.6.8-1.8Z" />
    </>
  ),
  stethoscope: (
    <>
      <path d="M5 3v5a5 5 0 0 0 10 0V3" />
      <path d="M5 3H3.5M15 3h1.5M10 13v2a5 5 0 0 0 10 0v-2" />
      <circle cx="20" cy="11" r="2" />
    </>
  ),
  award: (
    <>
      <circle cx="12" cy="8" r="5" />
      <path d="m8.5 12-1 9 4.5-2.5L16.5 21l-1-9" />
    </>
  ),
  map: (
    <>
      <path d="m3 6 5-2 8 3 5-2v14l-5 2-8-3-5 2V6Z" />
      <path d="M8 4v14M16 7v14" />
    </>
  ),
  edit: (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9a2.7 2.7 0 0 1 5.2 1c0 1.8-2.7 2-2.7 3.7M12 17h.01" />
    </>
  ),
  external: (
    <>
      <path d="M14 3h7v7M21 3l-9 9" />
      <path d="M19 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h6" />
    </>
  ),
};

export function Icon({
  name,
  size = 20,
  filled = false,
  className,
  ...props
}: IconProps) {
  const isSolid =
    name === "facebook" ||
    name === "tiktok" ||
    name === "whatsapp" ||
    name === "phone";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : isSolid ? "currentColor" : "none"}
      stroke={isSolid && !filled ? "none" : "currentColor"}
      strokeWidth={name === "star" && filled ? 1 : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {paths[name]}
    </svg>
  );
}
