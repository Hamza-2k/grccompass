import JurisdictionForm from "./JurisdictionForm";
import styles from "../update-metadata.module.css";

export default function JurisdictionPage() {
  return (
    <div className={styles.pageHeader}>
      <h1>Jurisdiction</h1>
      <JurisdictionForm />
    </div>
  );
}
