"use client";
import Link from "next/link";
import styles from "./sidebar.module.css";
import { usePathname } from "next/navigation";
import { signout } from "@/app/auth/actions";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { useEffect, useState } from "react";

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
  { label: "NIST CSF 2.0 Coverage", href: "/dashboard/NIST-CSF2-coverage" },
  { label: "GRC Chatbot", href: "/dashboard/chatbot" },
  // { label: "Settings", href: "/dashboard/settings" }, // Uncomment if we add back settings page
];

const navLinksAdmin: NavInfo[] = [
  { label: "Chatbot Upload", href: "/dashboard/chatbot-upload" },
  { label: "Add Framework", href: "/dashboard/add-framework" },
  { label: "Update Metadata Tables", href: "/dashboard/update-metadata" },
  { label: "Audit Log", href: "/dashboard/audit-log" },
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  // Conditional render admin routes depending on role
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  useEffect(() => {
    const supabase = getBrowserSupabase();
    const checkAdminStatus = async () => {
      try {
        const { data, error } = await supabase.rpc("is_admin");

        if (!error && data === true) {
          // No error in checking and supabase verified role.
          setIsAdmin(true);
        }
      } catch (error: any) {
        console.error("Admin verification failed: ", error);
      }
    };
    checkAdminStatus();
  }, []);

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
        {isAdmin &&
          navLinksAdmin.map((link) => (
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
