"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignInButton, UserButton, useAuth } from "@clerk/nextjs";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const pathname = usePathname();
  const { isSignedIn, isLoaded } = useAuth();

  const navLinks = [
    { href: "/discover", label: "Discover" },
    { href: "/dashboard", label: "Dashboard" },
    { href: "/compare", label: "Compare" },
  ];

  return (
    <header className={styles.header}>
      <nav className={`${styles.nav} container`}>
        {/* Logo */}
        <Link href="/" className={styles.logo}>
          <span className={styles.logoIcon}>⊙</span>
          <span className={styles.logoText}>CarWatch</span>
        </Link>

        {/* Nav Links — signed-in only */}
        {isSignedIn && (
          <ul className={styles.links}>
            {navLinks.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  className={`${styles.link} ${pathname.startsWith(href) ? styles.active : ""}`}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        )}

        {/* Auth */}
        <div className={styles.auth}>
          {!isLoaded ? (
            <div className={`skeleton ${styles.authSkeleton}`} />
          ) : !isSignedIn ? (
            <>
              <SignInButton mode="modal">
                <button className="btn btn-secondary btn-sm">Sign In</button>
              </SignInButton>
              <Link href="/sign-up" className="btn btn-primary btn-sm">
                Get Started
              </Link>
            </>
          ) : (
            <>
              <Link href="/discover" className="btn btn-primary btn-sm">
                Find My Car
              </Link>
              <UserButton />
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
