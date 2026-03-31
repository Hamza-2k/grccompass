import styles from "./add-framework.module.css";
import StepNavigation from "./components/StepNavigation";

const steps = [
  {
    title: "Step One",
    route: "step-one",
    link: "/dashboard/add-framework/step-one",
  },
  {
    title: "Step Two",
    route: "step-two",
    link: "/dashboard/add-framework/step-two",
  },
  {
    title: "Step Three",
    route: "step-three",
    link: "/dashboard/add-framework/step-three",
  },
  {
    title: "Step Four",
    route: "step-four",
    link: "/dashboard/add-framework/step-four",
  },
  {
    title: "Review and Submit",
    route: "review",
    link: "/dashboard/add-framework/review",
  },
];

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

      <StepNavigation steps={steps}/>
      {children}
    </>
  );
}
