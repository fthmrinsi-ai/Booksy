const StatCard = ({
  icon,
  title,
  value,
  change,
  negative = false,
}) => {
  return (
    <div className="stat-card">

      <div className="stat-top">

        <div className="stat-icon">
          {icon}
        </div>

        <span
          className={
            negative
              ? "stat-change negative"
              : "stat-change"
          }
        >
          {change}
        </span>

      </div>


      <div className="stat-title">
        {title}
      </div>


      <div className="stat-value">
        {value}
      </div>

    </div>
  );
};

export default StatCard;