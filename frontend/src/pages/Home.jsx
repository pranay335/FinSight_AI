import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import {
  ShieldCheck, LayoutDashboard, Bot, ArrowRight,
  ChevronRight
} from 'lucide-react'
import { useCountUp } from '../hooks/useCountUp.js'

// Animated section wrapper
function FadeInSection({ children, delay = 0 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}

// Mini credibility card for hero mockup
function MiniNewsCard({ headline, score, type }) {
  const cfg = {
    verified:   { cls: 'badge-verified',   label: `✓ Verified · ${score}` },
    unverified: { cls: 'badge-unverified', label: `⚠ Unverified · ${score}` },
    suspicious: { cls: 'badge-suspicious', label: `✗ Suspicious · ${score}` },
  }[type]
  return (
    <div className="card p-3 mb-2 last:mb-0">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-fs-text leading-snug flex-1">{headline}</p>
        <span className={cfg.cls}>{cfg.label}</span>
      </div>
    </div>
  )
}

const int = (n) => Math.floor(Number(n) || 0)

export default function Home() {
  const [scrolled, setScrolled] = useState(false)
  const investors = int(useCountUp({ end: 130000000, duration: 2000, start: 0 }))
  const sources = int(useCountUp({ end: 15, duration: 1200, start: 0 }))
  const claims = int(useCountUp({ end: 0, duration: 100, start: 0 }))

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="min-h-screen bg-white">
      {/* ── NAVBAR ── */}
      <nav
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-white/90 backdrop-blur-md border-b border-fs-border shadow-sm'
            : 'bg-transparent'
        }`}
        style={{ height: 64 }}
      >
        <div className="container-xl flex items-center justify-between h-full">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-green-600 rounded-xl flex items-center justify-center text-white font-bold text-sm">FS</div>
            <span className="display-font font-bold text-lg">
              <span className="text-fs-green">FinSight</span><span className="text-fs-text"> AI</span>
            </span>
          </div>

          {/* Center nav */}
          <div className="hidden md:flex items-center gap-6">
            {['Features', 'How it Works', 'Roles', 'Demo'].map((item) => (
              <a key={item} href={`#${item.toLowerCase().replace(/ /g, '-')}`}
                className="text-sm font-medium text-fs-text-2 hover:text-fs-green transition-colors">
                {item}
              </a>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-ghost text-sm px-4 py-2">Login</Link>
            <Link to="/register" className="btn-primary text-sm px-5 py-2">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden dot-grid-muted">
        {/* Green radial glow */}
        <div className="absolute inset-0 green-glow pointer-events-none" />

        <div className="container-lg text-center pt-24 pb-16 relative z-10">
          <FadeInSection>
            {/* Headline */}
            <h1 className="display-font font-extrabold leading-tight mb-6" style={{ fontSize: 'clamp(2.4rem, 5vw, 4rem)' }}>
              <span className="text-fs-text">Trusted Financial Intelligence</span>
              <br />
              <span className="text-fs-green">for Every Investor</span>
            </h1>

            {/* Subtext */}
            <p className="text-lg text-fs-muted max-w-lg mx-auto mb-8 leading-relaxed">
              Aggregate data from 15+ sources. Score every claim with AI.
              Get role-based insights whether you are a retail investor or a portfolio manager.
            </p>

            {/* CTAs */}
            <div className="flex items-center justify-center gap-4 mb-10 flex-wrap">
              <Link to="/register"
                className="btn-primary text-base px-8 flex items-center gap-2"
                style={{ height: 52 }}>
                Start for Free <ArrowRight size={16} />
              </Link>
              <button className="btn-ghost text-base px-8" style={{ height: 52 }}>
                Watch Demo
              </button>
            </div>

            {/* Stat pills */}
            <div className="flex items-center justify-center gap-3 flex-wrap mb-14">
              {[
                { label: 'Investors Served', value: `${(investors / 10000000).toFixed(0)}Cr+` },
                { label: 'Unverified Claims Shown', value: '0' },
                { label: 'Role Dashboards', value: '3' },
              ].map((s) => (
                <div key={s.label}
                  className="flex items-center gap-2 bg-fs-elevated border border-fs-border-green rounded-full px-4 py-2">
                  <span className="number-font font-bold text-fs-green text-lg">{s.value}</span>
                  <span className="text-sm text-fs-text-2">{s.label}</span>
                </div>
              ))}
            </div>
          </FadeInSection>

          {/* Hero visual — credibility mockup */}
          <FadeInSection delay={0.2}>
            <div className="max-w-sm mx-auto animate-float">
              <div className="card p-4 shadow-card-hover border-fs-border-green">
                <p className="text-xs font-bold text-fs-muted uppercase tracking-wide mb-3 flex items-center gap-1.5">
                  <ShieldCheck size={12} className="text-fs-green" /> FinSight Credibility Engine
                </p>
                <MiniNewsCard headline="RBI holds repo rate at 6.5% for sixth consecutive meeting" score={97} type="verified" />
                <MiniNewsCard headline="HDFC Bank Q3 NII misses street estimates by 2%" score={66} type="unverified" />
                <MiniNewsCard headline="Smallcap XYZ Corp: 500% guaranteed returns!" score={12} type="suspicious" />
              </div>
            </div>
          </FadeInSection>
        </div>
      </section>

      {/* ── TRUST STRIP ── */}
      <section id="trust" className="bg-fs-bg border-y border-fs-border py-8">
        <FadeInSection>
          <div className="container-xl">
            <p className="text-center text-xs font-semibold text-fs-muted uppercase tracking-widest mb-6">
              Data sourced from trusted institutions
            </p>
            <div className="flex items-center justify-center gap-8 flex-wrap">
              {['RBI', 'SEBI', 'NSE', 'BSE', 'Reuters', 'PTI'].map((inst) => (
                <span key={inst}
                  className="text-base font-bold text-fs-muted/60 tracking-wide hover:text-fs-green transition-colors cursor-default">
                  {inst}
                </span>
              ))}
            </div>
          </div>
        </FadeInSection>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="section bg-white">
        <div className="container-xl">
          <FadeInSection>
            <h2 className="display-font text-3xl font-bold text-fs-text text-center mb-3">
              Everything you need. Nothing you don't.
            </h2>
            <p className="text-fs-muted text-center mb-12 max-w-md mx-auto">
              Built for India's 13 crore investors — from first-time SIP buyers to institutional portfolio managers.
            </p>
          </FadeInSection>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: ShieldCheck, color: '#D97706', borderColor: '#D97706',
                title: 'Trust & Credibility Engine',
                desc: 'Every news item is scored 0–100 before reaching you. Stops fake tips and pump-and-dump schemes in their tracks.',
              },
              {
                icon: LayoutDashboard, color: '#16A34A', borderColor: '#16A34A',
                title: 'Role-Based Intelligence',
                desc: 'Retail investor sees simple guidance. Portfolio manager gets Bloomberg-grade analytics. Same data — the right depth.',
              },
              {
                icon: Bot, color: '#2563EB', borderColor: '#2563EB',
                title: 'AI Financial Assistant',
                desc: 'Ask anything. Get cited, verified answers grounded in live market data and SEBI/RBI regulations.',
              },
            ].map((f, i) => {
              const Icon = f.icon
              return (
                <FadeInSection key={f.title} delay={i * 0.1}>
                  <div
                    className="card p-6 card-hover border-t-4 h-full"
                    style={{ borderTopColor: f.borderColor }}
                  >
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                      style={{ background: f.color + '15' }}>
                      <Icon size={20} style={{ color: f.color }} />
                    </div>
                    <h3 className="display-font text-lg font-bold text-fs-text mb-2">{f.title}</h3>
                    <p className="text-sm text-fs-muted leading-relaxed">{f.desc}</p>
                  </div>
                </FadeInSection>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="section bg-fs-elevated">
        <div className="container-xl">
          <FadeInSection>
            <h2 className="display-font text-3xl font-bold text-fs-text text-center mb-12">
              How FinSight AI works
            </h2>
          </FadeInSection>

          <div className="relative flex flex-col md:flex-row items-center justify-center gap-8 md:gap-0">
            {/* Dashed connector */}
            <div className="hidden md:block absolute top-8 left-1/4 right-1/4 border-t-2 border-dashed border-fs-border-green" />

            {[
              { step: '1', title: 'Aggregate', desc: 'Pulls from 15+ APIs: NSE, RBI, NewsAPI, company filings' },
              { step: '2', title: 'Verify',    desc: 'FinBERT scores every claim 0–100 for credibility and bias' },
              { step: '3', title: 'Optimize',  desc: 'Delivers role-specific actionable intelligence to you' },
            ].map((s, i) => (
              <FadeInSection key={s.step} delay={i * 0.15}>
                <div className="flex flex-col items-center text-center max-w-xs z-10 px-4">
                  <div className="w-16 h-16 rounded-full bg-fs-green flex items-center justify-center text-white display-font font-bold text-2xl mb-4 shadow-btn-green">
                    {s.step}
                  </div>
                  <h3 className="display-font text-lg font-bold text-fs-text mb-2">{s.title}</h3>
                  <p className="text-sm text-fs-muted">{s.desc}</p>
                </div>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── ROLE SHOWCASE ── */}
      <section id="roles" className="section bg-white">
        <div className="container-xl">
          <FadeInSection>
            <h2 className="display-font text-3xl font-bold text-fs-text text-center mb-3">
              One platform, three intelligent views
            </h2>
            <p className="text-fs-muted text-center mb-12 max-w-md mx-auto">
              Same verified data. Tailored depth for your role.
            </p>
          </FadeInSection>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                role: 'Retail Investor',
                badge: 'Simple & Guided',
                badgeColor: 'bg-green-100 text-green-700',
                preview: ['📊 Market mood: BULLISH', '✓ Your SIP is on track', '2 verified news items today'],
                link: '/dashboard/retail',
              },
              {
                role: 'Financial Advisor',
                badge: 'Research Focused',
                badgeColor: 'bg-blue-100 text-blue-700',
                preview: ['👥 24 clients under advisory', '🔴 3 need attention today', '4 SEBI/RBI updates this week'],
                link: '/dashboard/advisor',
              },
              {
                role: 'Portfolio Manager',
                badge: 'Bloomberg-Grade',
                badgeColor: 'bg-purple-100 text-purple-700',
                preview: ['📈 Sharpe: 1.42 (+0.08)', '⚠ 2 threshold alerts', 'Correlation matrix updated'],
                link: '/dashboard/pm',
              },
            ].map((card, i) => (
              <FadeInSection key={card.role} delay={i * 0.1}>
                <div className="card card-hover p-6 h-full flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="display-font font-bold text-fs-text">{card.role}</h3>
                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${card.badgeColor}`}>
                      {card.badge}
                    </span>
                  </div>
                  <div className="flex-1 bg-fs-bg rounded-xl p-3 mb-4 space-y-2">
                    {card.preview.map((line) => (
                      <p key={line} className="text-xs text-fs-text-2 font-medium">{line}</p>
                    ))}
                  </div>
                  <Link to={card.link}
                    className="flex items-center gap-1 text-sm font-semibold text-fs-green hover:text-fs-green-dark transition-colors">
                    Explore dashboard <ChevronRight size={14} />
                  </Link>
                </div>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-fs-text py-14">
        <div className="container-xl">
          <div className="flex flex-col md:flex-row justify-between gap-8 mb-10">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 bg-green-600 rounded-lg flex items-center justify-center text-white text-xs font-bold">FS</div>
                <span className="display-font font-bold text-white">FinSight AI</span>
              </div>
              <p className="text-sm text-fs-green font-semibold">Aggregate. Verify. Optimize.</p>
            </div>

            {/* Links */}
            <div className="flex gap-8 text-sm text-slate-400">
              {['Features', 'Roles', 'Demo', 'GitHub'].map((l) => (
                <a key={l} href="#" className="hover:text-white transition-colors">{l}</a>
              ))}
            </div>

            {/* Hackathon credit */}
            <p className="text-sm text-slate-400 max-w-xs">
              Built for <span className="text-white font-semibold">Union Bank of India</span> — AI-CSPARC Hackathon 2025
            </p>
          </div>

          <div className="border-t border-slate-700 pt-6 text-center text-xs text-slate-500">
            © 2025 FinSight AI. Data for informational purposes only. Not investment advice.
          </div>
        </div>
      </footer>
    </div>
  )
}
