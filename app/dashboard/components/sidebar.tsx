"use client";
import Link from "next/link";
import styles from "./sidebar.module.css";
import { usePathname } from "next/navigation";
import { signout } from "@/app/auth/actions";

type NavInfo = {
  label: string;
  href: string;
};

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
};

const navLinks: NavInfo[] = [
  { label: "GRC Framework Matrix", href: "/dashboard" },
  { label: "GRC Chatbot", href: "/dashboard/chatbot" },
  { label: "Chatbot Upload", href: "/dashboard/chatbot-upload" },
  { label: "Add Framework", href: "/dashboard/add-framework" },
  { label: "Update Metadata Tables", href: "/dashboard/update-metadata" },
  { label: "Audit Log", href: "/dashboard/audit-log" },
  // { label: "Settings", href: "/dashboard/settings" }, // Uncomment if we add back settings page
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className={`${styles.sidebar} ${isOpen ? styles.open : ""}`}>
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
            onClick={onClose}
            className={`${styles.navItem} ${pathname === link.href ? styles.navActive : ""}`}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <div className={styles.sbFooter}>
        {/* Sign out as a form posting to the server action so we can run server-side signout logic */}
        <form action={signout}>
          <button type="submit" className={styles.navItem}>
            Log out
          </button>
        </form>
      </div>
    </aside>
  );
}
