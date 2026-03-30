import AttributeForm from "./AttributeForm";
import styles from "../update-metadata.module.css";

export default function AttributePage() {
  return (
    <div className={styles.pageHeader}>
      <h1>Organization Attribute</h1>
      <AttributeForm />
    </div>
  );
}
