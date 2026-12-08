export default function CategoryEmblem({ title = '' }) {
  const t = title.toLowerCase();

  if (t.includes('tech') || t.includes('innovat')) {
    return (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <rect x="2" y="2" width="28" height="28" rx="9" fill="#0F172A" fillOpacity="0.06" />
        <path d="M12 12L8 16L12 20M20 12L24 16L20 20M17.5 10.5L14.5 21.5" stroke="#0F172A" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (t.includes('young') || t.includes('changemaker')) {
    return (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <rect x="2" y="2" width="28" height="28" rx="9" fill="#0071E3" fillOpacity="0.08" />
        <path d="M16 9.5L17.9 13.8L22.5 14.3L19 17.4L20 22L16 19.6L12 22L13 17.4L9.5 14.3L14.1 13.8L16 9.5Z" stroke="#0071E3" strokeWidth="1.65" strokeLinejoin="round" />
      </svg>
    );
  }

  if (t.includes('creative') || t.includes('art')) {
    return (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <rect x="2" y="2" width="28" height="28" rx="9" fill="#0F172A" fillOpacity="0.06" />
        <path d="M11.5 20.5L20.5 11.5M15 10.5H21.5V17" stroke="#0F172A" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (t.includes('social') || t.includes('sustain')) {
    return (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <rect x="2" y="2" width="28" height="28" rx="9" fill="#067647" fillOpacity="0.08" />
        <path d="M11.5 18.5C11.5 14 15 11 20.5 11.5C21 17 18 20.5 13.5 20.5C12.5 20.5 11.5 19.6 11.5 18.5Z" stroke="#067647" strokeWidth="1.65" strokeLinejoin="round" />
        <path d="M11.5 21.5L16.5 16.5" stroke="#067647" strokeWidth="1.65" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="28" height="28" rx="9" fill="#0F172A" fillOpacity="0.06" />
      <circle cx="16" cy="14" r="3.5" stroke="#0F172A" strokeWidth="1.7" />
      <path d="M10.5 22.5C11.5 19.8 13.5 18.5 16 18.5C18.5 18.5 20.5 19.8 21.5 22.5" stroke="#0F172A" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}
