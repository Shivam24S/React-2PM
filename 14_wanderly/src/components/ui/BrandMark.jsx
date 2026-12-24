export default function BrandMark({ light = false, size = 30 }) {
  const ring = light ? "rgba(255,255,255,0.28)" : "rgba(15,34,45,0.14)";
  const accent = "#C86446";
  const needleLight = light ? "#FFFFFF" : "#0F222D";

  return (
    <span className="w-brand-mark d-inline-flex align-items-center" aria-hidden="true">
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
        <circle cx="18" cy="18" r="16" stroke={ring} strokeWidth="1.5" />
        <path
          d="M18 6L21.5 16.5L18 19.5L14.5 16.5L18 6Z"
          fill={accent}
        />
        <path
          d="M18 30L14.5 19.5L18 16.5L21.5 19.5L18 30Z"
          fill={needleLight}
        />
        <circle cx="18" cy="18" r="2" fill={light ? "#0B1922" : "#FFFFFF"} />
      </svg>
    </span>
  );
}
