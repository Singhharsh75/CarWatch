import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar/Navbar";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "CarWatch — Intelligent Car Discovery Platform",
  description:
    "Find your perfect car in under 7 minutes. Our guided preference engine matches you with vehicles that fit your budget, lifestyle, and taste.",
};

const FEATURES = [
  {
    icon: "🎯",
    title: "Guided Interview",
    desc: "7-step preference flow designed for everyone — no automotive knowledge required.",
  },
  {
    icon: "⚡",
    title: "Instant Matching",
    desc: "Our weighted scoring engine ranks every car against your exact profile.",
  },
  {
    icon: "📋",
    title: "Curated Shortlist",
    desc: "Leave with 3–5 cars you can confidently explore, with plain-English explanations.",
  },
  {
    icon: "🔄",
    title: "Refine Anytime",
    desc: "Update your preferences, compare vehicles side-by-side, and share your shortlist.",
  },
];

const PERSONAS = [
  { emoji: "🎓", label: "First-Time Buyer", desc: "Has a budget, needs direction" },
  { emoji: "⬆️", label: "The Upgrader", desc: "Wants to survey the market" },
  { emoji: "🎁", label: "Proxy Buyer", desc: "Buying for a family member" },
  { emoji: "🔍", label: "Overwhelmed Researcher", desc: "20 tabs open, can't decide" },
];

const STATS = [
  { value: "200+", label: "Indian market vehicles" },
  { value: "< 7 min", label: "Average session time" },
  { value: "92%", label: "Avg. match accuracy" },
  { value: "3–5", label: "Cars in every shortlist" },
];

export default function HomePage() {
  return (
    <>
      <Navbar />

      <main>
        {/* ── Hero ────────────────────────────────────────────────── */}
        <section className={styles.hero}>
          <div className={styles.heroGlow} aria-hidden />
          <div className={`container ${styles.heroContent}`}>
            <div className={`badge badge-accent animate-fade-up ${styles.heroBadge}`}>
              🇮🇳 Indian Market · 200+ Vehicles
            </div>

            <h1 className={`animate-fade-up animate-delay-1 ${styles.heroTitle}`}>
              Find Your Perfect Car
              <span className={styles.heroTitleAccent}> in Minutes</span>
            </h1>

            <p className={`animate-fade-up animate-delay-2 ${styles.heroDesc}`}>
              CarWatch interviews you, learns your preferences, and delivers a{" "}
              <strong>personalized shortlist</strong> of 3–5 vehicles — no automotive knowledge
              required.
            </p>

            <div className={`animate-fade-up animate-delay-3 ${styles.heroCta}`}>
              <Link href="/sign-up" className="btn btn-primary btn-lg">
                Start Discovery →
              </Link>
              <Link href="/sign-in" className="btn btn-secondary btn-lg">
                Sign In
              </Link>
            </div>

            <p className={`animate-fade-up animate-delay-4 ${styles.heroHint}`}>
              Free · No credit card · Takes under 7 minutes
            </p>
          </div>
        </section>

        {/* ── Stats ───────────────────────────────────────────────── */}
        <section className={styles.stats}>
          <div className="container">
            <div className={styles.statsGrid}>
              {STATS.map((s) => (
                <div key={s.label} className={styles.statItem}>
                  <span className={styles.statValue}>{s.value}</span>
                  <span className={styles.statLabel}>{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Features ────────────────────────────────────────────── */}
        <section className={styles.features}>
          <div className="container">
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>How CarWatch Works</h2>
              <p className={styles.sectionDesc}>
                A guided, visual experience that turns vague wishes into a concrete shortlist.
              </p>
            </div>
            <div className={styles.featuresGrid}>
              {FEATURES.map((f, i) => (
                <div
                  key={f.title}
                  className={`card ${styles.featureCard} animate-fade-up`}
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <span className={styles.featureIcon}>{f.icon}</span>
                  <h3 className={styles.featureTitle}>{f.title}</h3>
                  <p className={styles.featureDesc}>{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Who It's For ─────────────────────────────────────────── */}
        <section className={styles.personas}>
          <div className="container">
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Built for Every Type of Buyer</h2>
            </div>
            <div className={styles.personasGrid}>
              {PERSONAS.map((p) => (
                <div key={p.label} className={`card card-interactive ${styles.personaCard}`}>
                  <span className={styles.personaEmoji}>{p.emoji}</span>
                  <strong className={styles.personaLabel}>{p.label}</strong>
                  <span className={styles.personaDesc}>{p.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA Banner ──────────────────────────────────────────── */}
        <section className={styles.ctaBanner}>
          <div className={`container ${styles.ctaInner}`}>
            <h2 className={styles.ctaTitle}>Ready to find your car?</h2>
            <p className={styles.ctaDesc}>
              Join thousands of buyers who used CarWatch to make a confident decision.
            </p>
            <Link href="/sign-up" className="btn btn-primary btn-lg">
              Start for Free →
            </Link>
          </div>
        </section>
      </main>

      {/* ── Footer ────────────────────────────────────────────────── */}
      <footer className={styles.footer}>
        <div className={`container ${styles.footerInner}`}>
          <span className={styles.footerLogo}>⊙ CarWatch</span>
          <p className={styles.footerCopy}>
            © {new Date().getFullYear()} CarWatch. Built for the Indian car buyer.
          </p>
        </div>
      </footer>
    </>
  );
}
