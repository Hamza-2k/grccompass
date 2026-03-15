"use client";

import Link from "next/link";
import styles from "./sidebar.module.css";
import { usePathname } from "next/navigation";

type NavInfo = {
  label: string;
  href: string;
};

const navLinks: NavInfo[] = [
  { label: "GRC Framework Matrix", href: "/dashboard" },
  { label: "GRC Chatbot", href: "/dashboard/chatbot" },
  { label: "Add Framework", href: "/dashboard/add-framework" },
  { label: "Update Metadata Tables", href: "/dashboard/update-metadata" },
  { label: "Audit Log", href: "/dashboard/audit-log" },
  // { label: "Settings", href: "/dashboard/settings" }, // Uncomment if we add back settings page
];

export function Sidebar() {
  // Pathname is used to determine which nav item is active, and apply different styling to it.
  const pathname = usePathname();

  return (
    <aside className={styles.sidebar}>
      <a className={styles.sbLogo}>
        <span className={styles.sbLogoName}>
          GRC <span>Compass</span>
        </span>
      </a>
      <nav className={styles.sbNav}>
        <span className={styles.sbSectionLabel}>Platform</span>
        {navLinks.map((link) => (
          <Link
            key={link.label}
            href={link.href}
            className={`${styles.navItem} ${pathname === link.href ? styles.navActive : ""}`}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <div className={styles.sbFooter}>
        {/* Hook up log out logic to button below */}
        <Link className={styles.navItem} href="/">
          Logout
        </Link>
      </div>
    </aside>
  );
}
