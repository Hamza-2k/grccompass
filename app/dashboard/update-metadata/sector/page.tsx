import SectorForm from "./SectorForm";
import styles from "../update-metadata.module.css";

export default function SectorPage() {
  return (
    <div className={styles.pageHeader}>
      <h1>Sector</h1>
      <SectorForm />
    </div>
  );
}
