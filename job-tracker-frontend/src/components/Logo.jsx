function Logo() {
  return (
    <span className="flex items-center gap-2.5 text-lg font-bold text-white">
      <svg viewBox="5 5 22 22" className="size-6" aria-hidden="true">
        <rect x="6" y="7" width="5" height="18" rx="2" fill="#6f9bff" />
        <rect x="13.5" y="7" width="5" height="12" rx="2" fill="#f2b544" />
        <rect x="21" y="7" width="5" height="7" rx="2" fill="#4cc38a" />
      </svg>
      Job Tracker
    </span>
  );
}

export default Logo;
