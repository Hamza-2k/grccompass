import styles from "./statscard.module.css";
import { StatCard } from "../types/grc-matrix-types";

export default function StatsCard({ stats }: { stats: StatCard[] }) {
  if (!stats) return <div></div>; // Empty
  return (
    <div className={styles.statsRow}>
      {stats.map((stat, indx) => (
        <div key={indx} className={styles.statCard}>
          <div className={styles.statValue}>{stat.value}</div>
          <div className={styles.statLabel}>{stat.label}</div>
        </div>
      ))}
    </div>
  );
}
