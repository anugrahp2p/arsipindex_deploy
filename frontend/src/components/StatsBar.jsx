import { STATUS_LABEL, STATUS_ORDER, STATUS_THEME } from "../utils/status";

const STATUS_ITEMS = [
  {
    key: "",
    label: "Semua",
    field: "total",
    activeClass: "bg-primary border-primary text-on-primary",
    activeBadgeClass: "bg-white/20 text-on-primary",
  },
  ...STATUS_ORDER.map((key) => ({
    key,
    label: STATUS_LABEL[key],
    field: key,
    activeClass: STATUS_THEME[key].pill,
    activeBadgeClass: STATUS_THEME[key].badge,
  })),
];

export default function StatsBar({
  stats,
  activeStatus,
  visibleCount,
  loading,
  onSelectStatus,
}) {
  return (
    <section
      aria-label="Filter Status Bacaan"
      className="flex flex-col gap-2 md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-3"
    >
      <div className="overflow-x-auto no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
        <div
          role="tablist"
          aria-label="Status koleksi buku"
          className="inline-flex items-center gap-2 whitespace-nowrap md:flex md:flex-wrap"
        >
          {STATUS_ITEMS.map((item) => {
            const isActive = activeStatus === item.key;
            return (
              <button
                key={item.label}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectStatus(item.key)}
                className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-[12px] leading-[16px] md:text-[13px] md:leading-[18px] font-medium transition-colors cursor-pointer ${
                  isActive
                    ? item.activeClass
                    : "bg-surface-container border-outline-variant text-on-surface-muted hover:text-on-surface"
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[12px] leading-[16px] font-medium tabular-nums ${
                    isActive
                      ? item.activeBadgeClass
                      : "bg-surface-muted text-on-surface-muted"
                  }`}
                >
                  {stats[item.field]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {!loading && (
        <span className="text-[12px] leading-[16px] md:text-[13px] md:leading-[18px] text-on-surface-variant tabular-nums">
          {visibleCount} dari {stats.total} buku
        </span>
      )}
    </section>
  );
}
