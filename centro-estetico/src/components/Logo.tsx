import { site } from "@/lib/site";

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 32 32" className="h-8 w-8 text-iris" aria-hidden="true">
        <g fill="currentColor">
          <ellipse cx="16" cy="10" rx="4.2" ry="8" />
          <ellipse cx="16" cy="10" rx="4.2" ry="8" transform="rotate(72 16 16)" opacity=".75" />
          <ellipse cx="16" cy="10" rx="4.2" ry="8" transform="rotate(144 16 16)" opacity=".55" />
          <ellipse cx="16" cy="10" rx="4.2" ry="8" transform="rotate(216 16 16)" opacity=".55" />
          <ellipse cx="16" cy="10" rx="4.2" ry="8" transform="rotate(288 16 16)" opacity=".75" />
        </g>
        <circle cx="16" cy="16" r="2.6" fill="#FBF8F4" />
      </svg>
      <span className="leading-none">
        <span className="block font-serif text-2xl font-semibold tracking-wide">{site.name}</span>
        <span className="block text-[10px] uppercase tracking-[0.25em] text-muted">{site.tagline}</span>
      </span>
    </span>
  );
}
