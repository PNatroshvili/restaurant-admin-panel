const COLORS: Record<string, string> = {
  approved:   'bg-success/15 text-success',
  confirmed:  'bg-success/15 text-success',
  active:     'bg-success/15 text-success',
  pending:    'bg-warning/15 text-warning',
  draft:      'bg-warning/15 text-warning',
  rejected:   'bg-error/15 text-error',
  cancelled:  'bg-error/15 text-error',
  blocked:    'bg-error/15 text-error',
  suspended:  'bg-error/15 text-error',
  hidden:     'bg-muted/15 text-muted',
  admin:      'bg-primary/15 text-primary',
  restaurant_manager: 'bg-blue-500/15 text-blue-400',
  user:       'bg-elevated text-secondary',
};

const LABELS: Record<string, string> = {
  approved: 'დამტკიცებული', confirmed: 'დადასტურებული', active: 'აქტიური',
  pending: 'მოლოდინში', draft: 'მონახაზი', rejected: 'უარყოფილი',
  cancelled: 'გაუქმებული', blocked: 'დაბლოკილი', suspended: 'შეჩერებული',
  hidden: 'დამალული', admin: 'ადმინი', restaurant_manager: 'მენეჯერი', user: 'მომხმარებელი',
};

export default function Badge({ value }: { value: string }) {
  const cls = COLORS[value] || 'bg-elevated text-secondary';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${cls}`}>
      {LABELS[value] || value}
    </span>
  );
}
