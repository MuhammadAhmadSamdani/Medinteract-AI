import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FlaskConical } from 'lucide-react'
import { Logo } from '../components/brand/Logo'
import { Button, Input, Field, Segmented } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { BRAND } from '../config/branding'

function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center bg-bg px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-[380px]">
        <div className="mb-8 flex justify-center">
          <Logo showTagline />
        </div>
        <h1 className="text-center text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-1.5 text-center text-sm text-muted">{subtitle}</p>
        <div className="mt-6 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-xs text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
          <FlaskConical className="mt-0.5 size-3.5 shrink-0" />
          Demonstration authentication. No password is checked or stored, and no data is sent to a server.
        </div>
        <div className="mt-5">{children}</div>
        <p className="mt-6 text-center text-sm text-muted">{footer}</p>
        <p className="mt-10 text-center text-xs text-faint">{BRAND.tagline}</p>
      </motion.div>
    </div>
  )
}

function useAuthForm(mode) {
  const { login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' })
  const [error, setError] = useState('')
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e?.target ? e.target.value : e }))
  const submit = async (e) => {
    e.preventDefault()
    if (mode === 'register' && !form.name.trim()) return setError('Please enter your name.')
    if (!/\S+@\S+\.\S+/.test(form.email)) return setError('Please enter a valid email address.')
    if (form.password.length < 6) return setError('Password must be at least 6 characters.')
    setError('')
    await (mode === 'register' ? register(form) : login(form))
    navigate(location.state?.from || '/', { replace: true })
  }
  return { form, set, submit, error }
}

const roleOptions = [
  { value: 'user', label: 'User' },
  { value: 'admin', label: 'Admin (demo)' },
]

export function Login() {
  const { form, set, submit, error } = useAuthForm('login')
  const { login } = useAuth()
  const navigate = useNavigate()
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue to your analyses"
      footer={
        <>
          Don't have an account?{' '}
          <Link to="/register" className="font-medium text-accent-text hover:underline">
            Sign up
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-3.5" noValidate>
        <Field label="Email">{(id) => <Input id={id} type="email" autoComplete="email" value={form.email} onChange={set('email')} placeholder="you@example.com" />}</Field>
        <Field label="Password">{(id) => <Input id={id} type="password" autoComplete="current-password" value={form.password} onChange={set('password')} placeholder="••••••" />}</Field>
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium">Sign in as</span>
          <Segmented size="sm" value={form.role} onChange={set('role')} options={roleOptions} />
        </div>
        {error && (
          <p className="text-sm text-red-600 dark:text-red-400" role="alert">
            {error}
          </p>
        )}
        <Button type="submit" variant="primary" size="lg" className="w-full">
          Continue
        </Button>
        <div className="flex items-center gap-3 py-1 text-xs text-faint">
          <span className="h-px flex-1 bg-line" /> OR <span className="h-px flex-1 bg-line" />
        </div>
        <Button
          type="button"
          size="lg"
          className="w-full"
          onClick={async () => {
            await login({ email: 'demo@medinteract.example', name: 'Demo User', role: 'admin' })
            navigate('/')
          }}
        >
          Continue with demo account
        </Button>
      </form>
    </AuthShell>
  )
}

export function Register() {
  const { form, set, submit, error } = useAuthForm('register')
  return (
    <AuthShell
      title="Create your account"
      subtitle="Start analyzing prescriptions in seconds"
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-accent-text hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-3.5" noValidate>
        <Field label="Full name">{(id) => <Input id={id} autoComplete="name" value={form.name} onChange={set('name')} placeholder="Your name" />}</Field>
        <Field label="Email">{(id) => <Input id={id} type="email" autoComplete="email" value={form.email} onChange={set('email')} placeholder="you@example.com" />}</Field>
        <Field label="Password" hint="At least 6 characters.">
          {(id) => <Input id={id} type="password" autoComplete="new-password" value={form.password} onChange={set('password')} placeholder="••••••" />}
        </Field>
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium">Account role</span>
          <Segmented size="sm" value={form.role} onChange={set('role')} options={roleOptions} />
        </div>
        {error && (
          <p className="text-sm text-red-600 dark:text-red-400" role="alert">
            {error}
          </p>
        )}
        <Button type="submit" variant="primary" size="lg" className="w-full">
          Create account
        </Button>
      </form>
    </AuthShell>
  )
}
