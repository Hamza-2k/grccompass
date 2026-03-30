import styles from "./add-framework.module.css";
import StepNavigation from "./components/StepNavigation";

export default function AddFrameworkLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <div className={styles.pageHeader}>
        <h1>Add a GRC Document</h1>
        <p>Add a new GRC document metadata to the database.</p>
      </div>

      <StepNavigation />
      {children}
    </>
  );
}
