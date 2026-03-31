import ComplianceForm from "./ComplianceForm";
import styles from "../update-metadata.module.css";

export default function CompliancePage() {
  return (
    <div className={styles.pageHeader}>
      <h1>Compliance Domain</h1>
      <ComplianceForm />
    </div>
  );
}
