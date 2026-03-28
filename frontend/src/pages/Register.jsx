import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import {
  Mail, Lock, Eye, EyeOff, User, ShieldCheck,
  TrendingUp, Briefcase, BarChart2,
} from 'lucide-react'
import { useAuthStore } from '../stores/authStore.js'

/* ─── Constants ──────────────────────────────── */
const ROLES = [
  {
    id: 'retail',
    label: 'Retail Investor',
    Icon: BarChart2,
    desc: 'SIPs, mutual funds & stocks',
  },
  {
    id: 'advisor',
    label: 'Financial Advisor',
    Icon: Briefcase,
    desc: 'Managing portfolios for clients',
  },
  {
    id: 'pm',
    label: 'Portfolio Manager',
    Icon: TrendingUp,
    desc: 'Institutional & HNI portfolios',
  },
]

const STEPS = ['Account details', 'Your role', 'Preferences']

/* ─── Password Strength ──────────────────────── */
function calcStrength(pw = '') {
  let s = 0
  if (pw.length >= 8)           s++
  if (/[A-Z]/.test(pw))         s++
  if (/[0-9]/.test(pw))         s++
  if (/[^a-zA-Z0-9]/.test(pw)) s++
  return s
}

const STRENGTH_LABEL = ['', 'Weak', 'Fair', 'Good', 'Strong']
const STRENGTH_COLOR = ['#E2E8F0', '#EF4444', '#F59E0B', '#EAB308', '#16A34A']

/* ─── Toast ──────────────────────────────────── */
function Toast({ visible }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : -16 }}
      transition={{ duration: 0.25 }}
      style={{
        position: 'fixed',
        top: 20, left: '50%', transform: 'translateX(-50%)',
        background: '#16A34A',
        color: '#fff',
        padding: '10px 20px',
        borderRadius: 10,
        fontSize: 13,
        fontWeight: 600,
        zIndex: 9999,
        pointerEvents: 'none',
        boxShadow: '0 4px 20px rgba(22,163,74,0.35)',
        whiteSpace: 'nowrap',
      }}
    >
      ✓ Account created! Redirecting to login...
    </motion.div>
  )
}

/* ─── Component ──────────────────────────────── */
export default function Register() {
  const navigate    = useNavigate()
  const setRole     = useAuthStore((s) => s.setRole)

  const [selectedRole, setSelectedRole] = useState('retail')
  const [showPw,       setShowPw]        = useState(false)
  const [showCpw,      setShowCpw]       = useState(false)
  const [pwStrength,   setPwStrength]    = useState(0)
  const [toast,        setToast]         = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm()

  const pw = watch('password', '')
  useEffect(() => { setPwStrength(calcStrength(pw)) }, [pw])

  const handleRoleChange = (roleId) => {
    setSelectedRole(roleId)
    setRole(roleId)
  }

  const onSubmit = () => {
    setToast(true)
    setTimeout(() => {
      setToast(false)
      navigate('/login')
    }, 1500)
  }

  /* ── Field animation variant ── */
  const fieldVariant = {
    hidden: { opacity: 0, y: 12 },
    show:   (i) => ({
      opacity: 1, y: 0,
      transition: { delay: i * 0.06, duration: 0.35, ease: 'easeOut' },
    }),
  }

  return (
    <>
      <Toast visible={toast} />

      <div
        style={{
          minHeight: '100vh',
          background: '#F8FAFB',
          backgroundImage: 'radial-gradient(circle, #BBF7D0 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 20px',
          position: 'relative',
        }}
      >
        {/* Radial green glow behind card */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse at center, rgba(22,163,74,0.07) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 540 }}
        >
          <div
            style={{
              background: '#fff',
              border: '1px solid #E2E8F0',
              borderRadius: 16,
              padding: '40px 40px',
              boxShadow: '0 4px 24px rgba(22,163,74,0.08)',
            }}
          >

            {/* ── Logo + heading ── */}
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{
                width: 44, height: 44,
                background: '#16A34A',
                borderRadius: 12,
                display: 'inline-flex',
                alignItems: 'center', justifyContent: 'center',
                marginBottom: 12,
              }}>
                <ShieldCheck size={22} color="#fff" />
              </div>
              <h1 style={{
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                fontWeight: 700, fontSize: 22,
                color: '#0F172A', margin: '0 0 6px',
              }}>
                Create your account
              </h1>
              <p style={{ fontSize: 13, color: '#64748B' }}>
                Join India's most trusted financial intelligence platform
              </p>
            </div>

            {/* ── Step Indicator ── */}
            <div style={{
              display: 'flex', alignItems: 'flex-start',
              marginBottom: 28, position: 'relative',
            }}>
              {STEPS.map((step, i) => (
                <motion.div
                  key={step}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1, duration: 0.3 }}
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    position: 'relative',
                  }}
                >
                  {/* Connector line (except last) */}
                  {i < STEPS.length - 1 && (
                    <div style={{
                      position: 'absolute',
                      top: 14, left: '50%', width: '100%',
                      height: 1,
                      background: '#E2E8F0',
                      zIndex: 0,
                    }} />
                  )}
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%',
                    background: i === 0 ? '#16A34A' : '#fff',
                    border: i === 0 ? '2px solid #16A34A' : '2px solid #E2E8F0',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 1, position: 'relative',
                    fontSize: 12, fontWeight: 700,
                    color: i === 0 ? '#fff' : '#94A3B8',
                  }}>
                    {i + 1}
                  </div>
                  <span style={{
                    fontSize: 10, fontWeight: 600, marginTop: 6,
                    color: i === 0 ? '#16A34A' : '#94A3B8',
                    textAlign: 'center',
                  }}>
                    {step}
                  </span>
                </motion.div>
              ))}
            </div>

            {/* ── Form ── */}
            <form
              onSubmit={handleSubmit(onSubmit)}
              style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
            >
              {/* Full name */}
              <motion.div custom={0} variants={fieldVariant} initial="hidden" animate="show">
                <label style={{ fontSize: 12, fontWeight: 500, color: '#334155', display: 'block', marginBottom: 6 }}>
                  Full name
                </label>
                <div style={{ position: 'relative' }}>
                  <User size={14} color="#94A3B8" style={{
                    position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                  }} />
                  <input
                    {...register('name', { required: 'Full name is required' })}
                    id="reg-name"
                    placeholder="Rahul Sharma"
                    className="input-field"
                    style={{ paddingLeft: 36 }}
                  />
                </div>
                {errors.name && (
                  <p style={{ fontSize: 11, color: '#DC2626', marginTop: 4 }}>{errors.name.message}</p>
                )}
              </motion.div>

              {/* Email */}
              <motion.div custom={1} variants={fieldVariant} initial="hidden" animate="show">
                <label style={{ fontSize: 12, fontWeight: 500, color: '#334155', display: 'block', marginBottom: 6 }}>
                  Email address
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail size={14} color="#94A3B8" style={{
                    position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                  }} />
                  <input
                    {...register('email', { required: 'Email is required' })}
                    id="reg-email"
                    type="email"
                    placeholder="you@example.com"
                    className="input-field"
                    style={{ paddingLeft: 36 }}
                  />
                </div>
                {errors.email && (
                  <p style={{ fontSize: 11, color: '#DC2626', marginTop: 4 }}>{errors.email.message}</p>
                )}
              </motion.div>

              {/* Password + strength bar */}
              <motion.div custom={2} variants={fieldVariant} initial="hidden" animate="show">
                <label style={{ fontSize: 12, fontWeight: 500, color: '#334155', display: 'block', marginBottom: 6 }}>
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock size={14} color="#94A3B8" style={{
                    position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                  }} />
                  <input
                    {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Min 6 characters' } })}
                    id="reg-password"
                    type={showPw ? 'text' : 'password'}
                    placeholder="Min 8 characters"
                    className="input-field"
                    style={{ paddingLeft: 36, paddingRight: 36 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    style={{
                      position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8',
                      display: 'flex', alignItems: 'center',
                    }}
                  >
                    {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>

                {/* Strength bar */}
                {pw.length > 0 && (
                  <div style={{ marginTop: 8 }}>
                    <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                      {[1, 2, 3, 4].map((seg) => (
                        <div
                          key={seg}
                          style={{
                            flex: 1, height: 6, borderRadius: 4,
                            background: seg <= pwStrength ? STRENGTH_COLOR[pwStrength] : '#E2E8F0',
                            transition: 'background 300ms ease',
                          }}
                        />
                      ))}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <span style={{
                        fontSize: 11, fontWeight: 600,
                        color: STRENGTH_COLOR[pwStrength],
                      }}>
                        {STRENGTH_LABEL[pwStrength]}
                      </span>
                    </div>
                  </div>
                )}
                {errors.password && (
                  <p style={{ fontSize: 11, color: '#DC2626', marginTop: 4 }}>{errors.password.message}</p>
                )}
              </motion.div>

              {/* Confirm password */}
              <motion.div custom={3} variants={fieldVariant} initial="hidden" animate="show">
                <label style={{ fontSize: 12, fontWeight: 500, color: '#334155', display: 'block', marginBottom: 6 }}>
                  Confirm password
                </label>
                <div style={{ position: 'relative' }}>
                  <ShieldCheck size={14} color="#94A3B8" style={{
                    position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                  }} />
                  <input
                    {...register('confirmPassword', {
                      validate: (val) => val === pw || 'Passwords do not match',
                    })}
                    id="reg-confirm-password"
                    type={showCpw ? 'text' : 'password'}
                    placeholder="Repeat password"
                    className="input-field"
                    style={{ paddingLeft: 36, paddingRight: 36 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCpw((v) => !v)}
                    style={{
                      position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8',
                      display: 'flex', alignItems: 'center',
                    }}
                  >
                    {showCpw ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p style={{ fontSize: 11, color: '#DC2626', marginTop: 4 }}>{errors.confirmPassword.message}</p>
                )}
              </motion.div>

              {/* ── Role selection cards ── */}
              <motion.div custom={4} variants={fieldVariant} initial="hidden" animate="show">
                <label style={{
                  fontSize: 10, fontWeight: 600, color: '#94A3B8',
                  textTransform: 'uppercase', letterSpacing: '0.08em',
                  display: 'block', marginBottom: 10,
                }}>
                  Select your role
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                  {ROLES.map(({ id, label, Icon, desc }) => {
                    const active = selectedRole === id
                    return (
                      <button
                        key={id}
                        id={`role-${id}`}
                        type="button"
                        onClick={() => handleRoleChange(id)}
                        style={{
                          position: 'relative',
                          padding: '14px 10px',
                          borderRadius: 12,
                          border: active ? '2px solid #16A34A' : '1.5px solid #E2E8F0',
                          background: active ? '#F0FDF4' : '#F8FAFB',
                          textAlign: 'left',
                          cursor: 'pointer',
                          transition: 'all 150ms ease',
                        }}
                        onMouseOver={(e) => {
                          if (!active) {
                            e.currentTarget.style.borderColor = '#BBF7D0'
                            e.currentTarget.style.background   = '#F0FDF4'
                          }
                        }}
                        onMouseOut={(e) => {
                          if (!active) {
                            e.currentTarget.style.borderColor = '#E2E8F0'
                            e.currentTarget.style.background   = '#F8FAFB'
                          }
                        }}
                      >
                        {/* Check badge */}
                        {active && (
                          <span style={{
                            position: 'absolute', top: 8, right: 8,
                          }}>
                            <span style={{
                              width: 16, height: 16,
                              background: '#16A34A',
                              borderRadius: '50%',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                              <svg viewBox="0 0 12 12" width="8" height="8">
                                <polyline
                                  points="2,6 5,9 10,3"
                                  strokeWidth="2" stroke="white" fill="none" strokeLinecap="round"
                                />
                              </svg>
                            </span>
                          </span>
                        )}
                        <Icon size={28} color={active ? '#16A34A' : '#94A3B8'} style={{ marginBottom: 8 }} />
                        <p style={{
                          fontSize: 12, fontWeight: 700,
                          color: active ? '#0F172A' : '#0F172A',
                          marginBottom: 3, lineHeight: 1.3,
                        }}>
                          {label}
                        </p>
                        <p style={{ fontSize: 10, color: '#64748B', lineHeight: 1.4 }}>
                          {desc}
                        </p>
                      </button>
                    )
                  })}
                </div>
              </motion.div>

              {/* ── Create Account button ── */}
              <motion.div custom={5} variants={fieldVariant} initial="hidden" animate="show">
                <button
                  id="create-account-btn"
                  type="submit"
                  style={{
                    width: '100%', height: 48,
                    background: '#16A34A',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 10,
                    fontSize: 15,
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'background 150ms ease, transform 150ms ease',
                    marginTop: 4,
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.background  = '#15803D'
                    e.currentTarget.style.transform   = 'translateY(-1px)'
                    e.currentTarget.style.boxShadow   = '0 4px 14px rgba(22,163,74,0.35)'
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background  = '#16A34A'
                    e.currentTarget.style.transform   = 'translateY(0)'
                    e.currentTarget.style.boxShadow   = 'none'
                  }}
                >
                  Create Account
                </button>
              </motion.div>
            </form>

            {/* ── Trust badges ── */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: 20, marginTop: 18,
              padding: '10px 0',
              borderTop: '1px solid #F1F5F9',
            }}>
              {[
                { icon: '🔒', text: 'Bank-grade security' },
                { icon: '📋', text: 'SEBI compliant' },
                { icon: '🛡',  text: 'Zero data sharing' },
              ].map(({ icon, text }) => (
                <span key={text} style={{
                  fontSize: 11, color: '#64748B',
                  display: 'flex', alignItems: 'center', gap: 5,
                }}>
                  {icon} {text}
                </span>
              ))}
            </div>

            {/* ── Sign in link ── */}
            <p style={{ textAlign: 'center', fontSize: 13, color: '#64748B', marginTop: 14 }}>
              Already have an account?{' '}
              <Link
                to="/login"
                style={{ color: '#16A34A', fontWeight: 600, textDecoration: 'none' }}
              >
                Sign in
              </Link>
            </p>

            {/* ── Fine print ── */}
            <p style={{
              textAlign: 'center', fontSize: 10,
              color: '#94A3B8', marginTop: 12,
              lineHeight: 1.6, maxWidth: 400,
              margin: '12px auto 0',
            }}>
              By creating an account you agree to our Terms of Service.
              Data protected under RBI data localization guidelines.
            </p>

          </div>
        </motion.div>
      </div>
    </>
  )
}
