import React from "react";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

export default function Dashboard({ stats }) {
  const data = {
    labels: ["High", "Medium", "Low"],
    datasets: [
      {
        label: "Tasks by priority",
        data: [
          stats?.byPriority?.High ?? 0,
          stats?.byPriority?.Medium ?? 0,
          stats?.byPriority?.Low ?? 0,
        ],
        backgroundColor: ["#ef4444", "#3b82f6", "#f59e0b"],
        borderColor: ["#ef4444", "#3b82f6", "#f59e0b"],
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { position: "bottom" },
      tooltip: { enabled: true },
    },
    cutout: "62%",
  };

  return (
    <section className="card">
      <div className="card__header">
        <div>
          <div className="card__title">Dashboard</div>
          <div className="card__subtitle">A quick snapshot of progress</div>
        </div>
      </div>

      <div className="kpis">
        <div className="kpi">
          <div className="kpi__label">Total</div>
          <div className="kpi__value">{stats?.total ?? 0}</div>
        </div>
        <div className="kpi kpi--good">
          <div className="kpi__label">Completed</div>
          <div className="kpi__value">{stats?.completed ?? 0}</div>
        </div>
        <div className="kpi kpi--warn">
          <div className="kpi__label">Pending</div>
          <div className="kpi__value">{stats?.pending ?? 0}</div>
        </div>
      </div>

      <div className="chart-wrap">
        <Doughnut data={data} options={options} />
      </div>
    </section>
  );
}

