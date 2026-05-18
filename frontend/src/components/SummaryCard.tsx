interface SummaryCardProps {
  title: string;
  count: number;
  variant: 'total' | 'paid' | 'pending' | 'overdue';
}

const SummaryCard = ({ title, count, variant }: SummaryCardProps) => {
  return (
    <div className={`summary-card summary-card--${variant}`}>
      <h3 className="summary-card__title">{title}</h3>
      <p className="summary-card__count">{count}</p>
    </div>
  );
};

export default SummaryCard;
