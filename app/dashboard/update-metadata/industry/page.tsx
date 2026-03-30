import IndustryForm from "./IndustryForm";
import styles from "../update-metadata.module.css";

export default function IndustryPage() {
  return (
    <div className={styles.pageHeader}>
      <h1>Industry</h1>
      <IndustryForm />
    </div>
  );
}
