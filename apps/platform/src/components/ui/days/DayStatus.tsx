// The green "Open" / gray "Closed" tag beside a day of the week.
export default function DayStatus({ isClosed }: { isClosed: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        isClosed
          ? "bg-status-inactive text-status-inactive-foreground"
          : "bg-status-active text-status-active-foreground"
      }`}
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rounded-full bg-current"
      />
      {isClosed ? "Closed" : "Open"}
    </span>
  );
}
