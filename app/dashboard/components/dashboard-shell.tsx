"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "./sidebar";
import styles from "../dashboard.module.css";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();

  // When Mobile: Close sidebar on route change
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [pathname]);

  // When sidebar open: Lock body scroll
  useEffect(() => {
    document.body.style.overflow = isSidebarOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isSidebarOpen]);

  return (
    <div className={styles.dashboardLayout}>
      {/* Hamburger menu: only visible on mobile. Hides hamburgermenu when sidebar is open */}
      {isSidebarOpen ? (
        <></>
      ) : (
        <button
          type="button"
          className={styles.hamburger}
          aria-label="Open navigation"
          aria-expanded={isSidebarOpen}
          onClick={() => setIsSidebarOpen(true)}
        >
          <span className={styles.hamburgerLine} />
          <span className={styles.hamburgerLine} />
          <span className={styles.hamburgerLine} />
        </button>
      )}

      {/* Backdrop: dims background when sidebar is open */}
      {isSidebarOpen && (
        <div
          className={styles.backdrop}
          onClick={() => setIsSidebarOpen(false)} // Closes sidebar when clicking backdrop (anything except sidebar)
          aria-hidden="true"
        />
      )}

      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <main className={styles.dashboardContent}>{children}</main>
    </div>
  );
}
