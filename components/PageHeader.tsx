interface Props {
  title: string;
  sub?: string;
  action?: React.ReactNode;
}

export default function PageHeader({ title, sub, action }: Props) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-xl font-black text-text">{title}</h1>
        {sub && <p className="text-secondary text-sm mt-0.5">{sub}</p>}
      </div>
      {action}
    </div>
  );
}
