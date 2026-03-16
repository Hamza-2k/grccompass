"use client";
import Link from "next/link";
import styles from "./sidebar.module.css";
import { usePathname } from "next/navigation";
import { signout } from "@/app/auth/actions";
import { useEffect, useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/client";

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
  const pathname = usePathname();
  //const [isAuth, setIsAuth] = useState(true);

 /* useEffect(() => {
    let mounted = true;
    try {
      const sb = getBrowserSupabase();
      // Check current session
      sb.auth.getSession().then((res) => {
        if (!mounted) return;
        setIsAuth(!!res.data.session);
      });

      // Listen for auth changes to update UI
      const { data:listener } = sb.auth.onAuthStateChange((_event, session) => {
        if (!mounted) return;
        setIsAuth(!!session?.user);
      });

      return () => {
        mounted = false;
        listener?.subscription.unsubscribe();
      };
    } catch (err) {
      // If env isn't available client-side, just keep isAuth false
      console.warn("Supabase client not initialized in Sidebar:", err);
    }
  }, []);
*/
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
        {/* Sign out as a form posting to the server action so we can run server-side signout logic */}
        
        <form action={signout}>
          <button type="submit" className={styles.navItem}>
            Sign out
          </button>
        </form>
         

        
        
        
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
