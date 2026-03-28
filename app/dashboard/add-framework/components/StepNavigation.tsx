"use client";
import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "../add-framework.module.css";

interface NavigationSteps {
  title: string;
  route: string;
  link: string;
}

export default function StepNavigation({
  steps,
}: {
  steps: NavigationSteps[];
}) {
  const pathname = usePathname();
  const currentPath = pathname.split("/").pop();

  return (
    <nav className={styles.stepNav} aria-label="Add framework steps">
      <ol className={styles.stepList}>
        {steps.map((step, index) => {
          const isActive = step.route === currentPath;

          return (
            <li key={step.route}>
              <Link
                className={clsx(styles.stepLink, {
                  [styles.stepLinkActive]: isActive,
                })}
                href={step.link}
                aria-current={isActive ? "step" : undefined}
              >
                <span className={styles.stepNumber}>{index + 1}</span>
                <span>
                  <p className={styles.stepTitle}>{step.title}</p>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
