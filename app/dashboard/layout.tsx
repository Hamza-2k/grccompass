import { Sidebar } from "./components/sidebar";
import "@/app/globals.css";
import styles from "./dashboard.module.css";

export default function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div>
      <div className={styles.dashboardLayout}>
        <Sidebar />
        <main className={styles.dashboardContent}>{children}</main>
      </div>
    </div>
  );
}
