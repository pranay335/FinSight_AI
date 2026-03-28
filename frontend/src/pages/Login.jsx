import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import {
  Mail, Lock, Eye, EyeOff, CheckCircle2, Loader2, ShieldCheck, Info,
} from 'lucide-react'
import { AreaChart, Area, ResponsiveContainer } from 'recharts'
import { useAuthStore } from '../stores/authStore.js'

/* ─── Constants ──────────────────────────────── */
const ROLES = [
  { id: 'retail',  label: 'Retail Investor' },
  { id: 'advisor', label: 'Financial Advisor' },
  { id: 'pm',      label: 'Portfolio Manager' },
]

const ROLE_ROUTES = {
  retail:  '/dashboard/retail',
  advisor: '/dashboard/advisor',
  pm:      '/dashboard/pm',
}

const FEATURES = [
  'Trust-scored news from 15+ verified sources',
  'AI assistant grounded in SEBI & RBI regulations',
  'Real-time Nifty 50 and portfolio insights',
]

/* Sparkline data – mimics a Nifty 50 uptrend */
const sparkData = [
  { v: 82 }, { v: 78 }, { v: 85 }, { v: 72 }, { v: 88 },
  { v: 65 }, { v: 74 }, { v: 60 }, { v: 69 }, { v: 55 },
  { v: 63 }, { v: 48 }, { v: 52 }, { v: 40 }, { v: 46 },
  { v: 35 }, { v: 42 }, { v: 30 }, { v: 38 }, { v: 22 },
]

/* ─── Component ──────────────────────────────── */
export default function Login() {
  const navigate        = useNavigate()
  const login           = useAuthStore((s) => s.login)
  const setRole         = useAuthStore((s) => s.setRole)
  const [selectedRole, setSelectedRole] = useState('retail')
  const [showPassword,  setShowPassword]  = useState(false)
  const [loading,       setLoading]       = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm()

  const handleRoleChange = (roleId) => {
    setSelectedRole(roleId)
    setRole(roleId)
  }

  const onSubmit = (data) => {
    setLoading(true)
    setTimeout(() => {
      login({ name: 'Rahul Sharma', email: data.email }, selectedRole)
      navigate(ROLE_ROUTES[selectedRole])
    }, 900)
  }

  const fillDemo = () => {
    setValue('email',    'demo@finsight.ai')
    setValue('password', 'demo123')
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', overflow: 'hidden' }}>

      {/* ══════════════ LEFT PANEL (58%) ══════════════ */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x:  0  }}
        transition={{ duration: 0.5 }}
        style={{
          width: '58%',
          background: 'linear-gradient(145deg, #F0FDF4 0%, #DCFCE7 100%)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
          overflow: 'hidden',
          padding: '56px 64px 0 64px',
        }}
        className="hidden lg:flex"
      >
        {/* Subtle dot grid overlay */}
        <div
          style={{
            position: 'absolute', inset: 0, pointerEvents: 'none',
            backgroundImage: 'radial-gradient(circle, #BBF7D0 1px, transparent 1px)',
            backgroundSize: '28px 28px',
            opacity: 0.5,
          }}
        />

        {/* ── Logo top-left ── */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 72 }}>
            <div style={{
              width: 40, height: 40,
              background: '#16A34A',
              borderRadius: 12,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <ShieldCheck size={20} color="#fff" />
            </div>
            <span style={{
              fontFamily: '"Plus Jakarta Sans", sans-serif',
              fontWeight: 800, fontSize: 20,
              color: '#0F172A',
            }}>
              FinSight AI
            </span>
          </div>

          {/* ── Headline ── */}
          <h1
            style={{
              fontFamily: '"Plus Jakarta Sans", sans-serif',
              fontWeight: 800, fontSize: 48,
              lineHeight: 1.12, marginBottom: 16,
            }}
          >
            <span style={{ color: '#0F172A' }}>Welcome back.</span>
            <br />
            <span style={{ color: '#16A34A' }}>Markets don't sleep.</span>
          </h1>

          {/* ── Subtext ── */}
          <p style={{ fontSize: 16, color: '#64748B', marginBottom: 40, maxWidth: 440 }}>
            Your role-based financial intelligence dashboard is ready.
          </p>

          {/* ── Feature rows ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {FEATURES.map((text) => (
              <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <CheckCircle2 size={20} color="#16A34A" style={{ flexShrink: 0 }} />
                <span style={{ fontSize: 15, color: '#334155', fontWeight: 500 }}>{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Recharts Sparkline watermark ── */}
        <div
          style={{
            position: 'absolute',
            bottom: 0, left: 0, right: 0,
            height: 130,
            opacity: 0.15,
            pointerEvents: 'none',
            zIndex: 0,
          }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sparkData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#16A34A" stopOpacity={0.6} />
                  <stop offset="95%" stopColor="#16A34A" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="v"
                stroke="#16A34A"
                strokeWidth={2}
                fill="url(#sparkGrad)"
                dot={false}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* ══════════════ RIGHT PANEL (42%) ══════════════ */}
      <motion.div
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x:  0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        style={{
          flex: 1,
          background: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 48px',
          boxShadow: '-8px 0 32px rgba(0,0,0,0.06)',
          overflowY: 'auto',
        }}
      >
        <div style={{ width: '100%', maxWidth: 380 }}>

          {/* ── Logo (centered) ── */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 24 }}>
            <div style={{
              width: 42, height: 42,
              background: '#16A34A',
              borderRadius: 12,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              marginBottom: 10,
            }}>
              <ShieldCheck size={22} color="#fff" />
            </div>
            <h2 style={{
              fontFamily: '"Plus Jakarta Sans", sans-serif',
              fontWeight: 700, fontSize: 22,
              color: '#0F172A', marginBottom: 4, textAlign: 'center',
            }}>
              Sign in to FinSight AI
            </h2>
            <p style={{ fontSize: 13, color: '#64748B', textAlign: 'center' }}>
              Enter your credentials to continue
            </p>
          </div>

          {/* ── Role Selector ── */}
          <div style={{ marginBottom: 20 }}>
            <p style={{
              fontSize: 10, fontWeight: 600,
              color: '#94A3B8', letterSpacing: '0.1em',
              textTransform: 'uppercase', marginBottom: 8,
            }}>
              I AM A...
            </p>
            <div style={{ display: 'flex', gap: 6 }}>
              {ROLES.map((r) => {
                const active = selectedRole === r.id
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleRoleChange(r.id)}
                    style={{
                      flex: 1,
                      padding: '8px 4px',
                      borderRadius: 8,
                      border: active ? '1.5px solid #16A34A' : '1.5px solid #E2E8F0',
                      background: active ? '#16A34A' : '#F8FAFB',
                      color: active ? '#fff' : '#334155',
                      fontSize: 11,
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'background 200ms ease, color 200ms ease, border-color 200ms ease',
                      boxShadow: active ? '0 2px 8px rgba(22,163,74,0.25)' : 'none',
                      lineHeight: 1.3,
                    }}
                  >
                    {r.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* ── Form ── */}
          <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

            {/* Email */}
            <div>
              <label style={{
                fontSize: 12, fontWeight: 500,
                color: '#334155', display: 'block', marginBottom: 6,
              }}>
                Email address
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} color="#94A3B8" style={{
                  position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                }} />
                <input
                  {...register('email', { required: 'Email is required' })}
                  id="login-email"
                  type="email"
                  placeholder="you@example.com"
                  className="input-field"
                  style={{ paddingLeft: 38 }}
                />
              </div>
              {errors.email && (
                <p style={{ fontSize: 11, color: '#DC2626', marginTop: 4 }}>{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <label style={{ fontSize: 12, fontWeight: 500, color: '#334155' }}>Password</label>
                <a
                  href="#"
                  style={{ fontSize: 12, color: '#16A34A', fontWeight: 500, textDecoration: 'none' }}
                  onMouseOver={(e) => (e.target.style.textDecoration = 'underline')}
                  onMouseOut={(e)  => (e.target.style.textDecoration = 'none')}
                >
                  Forgot password?
                </a>
              </div>
              <div style={{ position: 'relative' }}>
                <Lock size={16} color="#94A3B8" style={{
                  position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                }} />
                <input
                  {...register('password', { required: 'Password is required' })}
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="input-field"
                  style={{ paddingLeft: 38, paddingRight: 38 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  style={{
                    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8',
                    display: 'flex', alignItems: 'center',
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p style={{ fontSize: 11, color: '#DC2626', marginTop: 4 }}>{errors.password.message}</p>
              )}
            </div>

            {/* Demo hint card */}
            <div style={{
              background: '#F0FDF4',
              border: '1px solid #BBF7D0',
              borderRadius: 10,
              padding: '10px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Info size={15} color="#16A34A" style={{ flexShrink: 0 }} />
                <span style={{ fontSize: 12, color: '#334155' }}>
                  Demo: <strong>demo@finsight.ai</strong> / demo123
                </span>
              </div>
              <button
                type="button"
                id="use-demo-btn"
                onClick={fillDemo}
                style={{
                  fontSize: 11, fontWeight: 600,
                  color: '#16A34A',
                  background: 'white',
                  border: '1px solid #BBF7D0',
                  borderRadius: 6, padding: '4px 10px',
                  cursor: 'pointer', whiteSpace: 'nowrap',
                  transition: 'background 150ms ease',
                }}
                onMouseOver={(e) => (e.currentTarget.style.background = '#DCFCE7')}
                onMouseOut={(e)  => (e.currentTarget.style.background = 'white')}
              >
                Use demo ↗
              </button>
            </div>

            {/* Sign In button */}
            <button
              id="sign-in-btn"
              type="submit"
              disabled={loading}
              style={{
                height: 48,
                background: loading ? '#86EFAC' : '#16A34A',
                color: '#fff',
                border: 'none',
                borderRadius: 10,
                fontSize: 16,
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                transition: 'background 200ms ease, transform 150ms ease',
                marginTop: 4,
              }}
              onMouseOver={(e) => { if (!loading) e.currentTarget.style.background = '#15803D' }}
              onMouseOut={(e)  => { if (!loading) e.currentTarget.style.background = '#16A34A' }}
            >
              {loading ? (
                <>
                  <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* ── Divider ── */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            margin: '18px 0',
          }}>
            <div style={{ flex: 1, height: 1, background: '#E2E8F0' }} />
            <span style={{
              fontSize: 12, color: '#94A3B8',
              background: '#F8FAFB',
              padding: '0 8px',
            }}>
              or
            </span>
            <div style={{ flex: 1, height: 1, background: '#E2E8F0' }} />
          </div>

          {/* ── Google button ── */}
          <button
            id="google-signin-btn"
            type="button"
            style={{
              width: '100%', height: 44,
              background: '#fff',
              border: '1.5px solid #E2E8F0',
              borderRadius: 10,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              fontSize: 14, color: '#334155', fontWeight: 500,
              cursor: 'pointer',
              transition: 'border-color 150ms, box-shadow 150ms',
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.borderColor = '#BBF7D0'
              e.currentTarget.style.boxShadow   = '0 2px 8px rgba(22,163,74,0.08)'
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.borderColor = '#E2E8F0'
              e.currentTarget.style.boxShadow   = 'none'
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          {/* ── Register link ── */}
          <p style={{
            textAlign: 'center', fontSize: 14,
            color: '#64748B', marginTop: 24,
          }}>
            Don't have an account?{' '}
            <Link
              to="/register"
              style={{ color: '#16A34A', fontWeight: 600, textDecoration: 'none' }}
            >
              Register here
            </Link>
          </p>
        </div>
      </motion.div>

      {/* Inline spin keyframes */}
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
