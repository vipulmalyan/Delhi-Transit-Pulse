type Props = {
  title: string;
  value: string | number;
};

export default function StatsCard({
  title,
  value,
}: Props) {
  return (
    <div className="stat-card">
      <h3>{title}</h3>
      <h2>{value}</h2>
    </div>
  );
}