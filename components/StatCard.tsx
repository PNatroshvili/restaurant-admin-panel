interface Props {
  label: string;
  value: number | string;
  icon: string;
  color?: string;
  sub?: string;
}

export default function StatCard({ label, value, icon, color = '#00B67A', sub }: Props) {
  return (
    <div className="bg-surface border border-border rounded-2xl p-5 flex items-start gap-4">
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
        style={{ backgroundColor: color + '22' }}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-2xl font-black text-text">{value}</div>
        <div className="text-secondary text-sm font-semibold mt-0.5">{label}</div>
        {sub && <div className="text-muted text-xs mt-1">{sub}</div>}
      </div>
    </div>
  );
}
