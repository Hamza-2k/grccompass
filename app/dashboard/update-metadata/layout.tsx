import styles from "./update-metadata.module.css";
import StepNavigation from "../add-framework/components/StepNavigation";

const steps = [
  {
    title: "Jurisdiction",
    route: "jurisdiction",
    link: "/dashboard/update-metadata/jurisdiction",
  },
  {
    title: "Industry",
    route: "industry",
    link: "/dashboard/update-metadata/industry",
  },
  {
    title: "Sector",
    route: "sector",
    link: "/dashboard/update-metadata/sector",
  },
  {
    title: "Organization Attribute",
    route: "org-attribute",
    link: "/dashboard/update-metadata/org-attribute",
  },
  {
    title: "Compliance Domain",
    route: "compliance-domain",
    link: "/dashboard/update-metadata/compliance-domain",
  },
];

export default function AddMetadataLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <div className={styles.pageHeader}>
        <h1>Update metadata</h1>
        <p>Update and make changes to metadata tables.</p>
      </div>

      <StepNavigation steps={steps} />
      {children}
    </>
  );
}
