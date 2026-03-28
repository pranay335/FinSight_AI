import { Lightbulb, ArrowRight } from 'lucide-react'

const TIPS = [
  {
    term: 'SIP — Systematic Investment Plan',
    explanation:
      'Invest a fixed amount every month automatically — like an EMI, but for building wealth. Even ₹500/month in a good mutual fund can grow significantly over 10 years thanks to the power of compounding.',
    link: '#',
  },
  {
    term: 'CAGR — Compound Annual Growth Rate',
    explanation:
      'The rate at which your investment grows year-over-year. If your mutual fund has a 12% CAGR, ₹1 lakh becomes ₹3.1 lakh in 10 years. Always compare funds by CAGR, not just returns.',
    link: '#',
  },
  {
    term: 'Expense Ratio',
    explanation:
      'The annual fee a mutual fund charges for managing your money. A 0.5% expense ratio means you pay ₹500 per ₹1 lakh invested. Lower is better — direct plans always have lower expense ratios.',
    link: '#',
  },
  {
    term: 'P/E Ratio — Price to Earnings',
    explanation:
      'How much investors are paying per rupee of profit. A P/E of 20 means you pay ₹20 for every ₹1 of earnings. Compare with the sector average to judge if a stock is cheap or expensive.',
    link: '#',
  },
]

// Rotate by date (same tip all day, changes daily)
const todayTip = TIPS[new Date().getDate() % TIPS.length]

export default function LearningTip() {
  return (
    <div style={{
      background: '#fff',
      border: '1px solid #E2E8F0',
      borderTop: '3px solid #D97706',
      borderRadius: 16,
      padding: '20px',
      height: '100%',
      boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Heading row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <Lightbulb size={20} color="#D97706" />
        <span style={{
          fontSize: 13, fontWeight: 600, color: '#D97706',
          textTransform: 'uppercase', letterSpacing: '0.06em',
        }}>
          Today's Term
        </span>
      </div>

      {/* Term */}
      <h3 style={{
        fontFamily: '"Plus Jakarta Sans", sans-serif',
        fontWeight: 700, fontSize: 17,
        color: '#0F172A',
        lineHeight: 1.35,
        marginBottom: 10,
      }}>
        {todayTip.term}
      </h3>

      {/* Explanation */}
      <p style={{
        fontSize: 13, color: '#334155',
        lineHeight: 1.7, flex: 1,
      }}>
        {todayTip.explanation}
      </p>

      {/* Learn more link */}
      <a
        href={todayTip.link}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 4,
          fontSize: 13, fontWeight: 600, color: '#16A34A',
          textDecoration: 'none', marginTop: 16,
        }}
        onMouseOver={(e) => (e.currentTarget.style.gap = '8px')}
        onMouseOut={(e) => (e.currentTarget.style.gap = '4px')}
      >
        Learn more <ArrowRight size={13} />
      </a>
    </div>
  )
}
