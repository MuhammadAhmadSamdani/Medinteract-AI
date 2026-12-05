import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight, FileDown, FlaskConical, GitCompareArrows, Info, Languages,
  MessageCircleQuestion, ScanLine, Stethoscope, UploadCloud, UserRound,
} from 'lucide-react'
import { Logo } from '../components/brand/Logo'
import { Button, Input, Field, Segmented } from '../components/ui'
import { ThemePicker } from '../components/account/ThemePicker'
import { useAuth } from '../context/AuthContext'
import { reviewSteps } from '../components/analysis/WorkspacePanels'
import { BRAND } from '../config/branding'

const YEAR = new Date().getFullYear()

const sections = [
  { id: 'features', label: 'Features' },
  { id: 'how-to-use', label: 'How it works' },
  { id: 'views', label: 'Views' },
]

const features = [
  { icon: UploadCloud, title: 'Upload or scan', text: 'Add a PDF, Word file, photo or plain text. You can also scan a paper prescription with your camera.' },
  { icon: ScanLine, title: 'Medicine extraction', text: 'Medicine names and doses are read from the prescription, and you confirm them before any check runs.' },
  { icon: GitCompareArrows, title: 'Interaction checks', text: 'Every pair of medicines is checked, and each finding is marked high, moderate or low severity.' },
  { icon: Languages, title: 'English and Urdu', text: 'The Patient View explains the findings in simple English or Urdu.' },
  { icon: MessageCircleQuestion, title: 'Follow-up questions', text: 'Ask about a flagged pair or a medicine, and get answers based on the report.' },
  { icon: FileDown, title: 'PDF reports', text: 'Download or print a clean report to discuss with your doctor or pharmacist.' },
]

function Reveal({ children, className, delay = 0, as = 'div', ...props }) {
  const reduce = useReducedMotion()
  const Tag = motion[as]
  return (
    <Tag
      {...props}
      className={className}
      initial={reduce ? false : { opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : delay, ease: 'easeOut' }}
    >
      {children}
    </Tag>
  )
}

function SectionHeading({ number, label, title, text }) {
  return (
    <Reveal className="lp-section-head">
      <p className="lp-section-label"><span>{number}</span>{label}</p>
      <h2>{title}</h2>
      {text && <p className="lp-section-text">{text}</p>}
    </Reveal>
  )
}

// Section links go through the router so they also work with hash routing (client preview build).
const section = (id) => ({ pathname: '/login', hash: `#${id}` })

function AuthShell({ title, subtitle, children, footer, details = false }) {
  const { hash } = useLocation()

  useEffect(() => {
    if (!hash) return
    const frame = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView())
    return () => cancelAnimationFrame(frame)
  }, [hash])

  return (
    <div className="lp">
      <header className="lp-header">
        <div className="lp-inner lp-header-row">
          <Link to="/login" aria-label={BRAND.name + ' home'}><Logo /></Link>
          <nav className="lp-nav" aria-label="Page sections">
            {details
              ? sections.map(({ id, label }) => <Link key={id} to={section(id)}>{label}</Link>)
              : <Link to="/login">Back to home</Link>}
          </nav>
          <div className="lp-header-actions">
            <ThemePicker />
            <Link to={section('sign-in')} className="lp-btn lp-btn-primary lp-btn-sm">Sign in</Link>
          </div>
        </div>
      </header>

      <main>
        <section className="lp-hero" aria-labelledby="hero-title">
          <div className="lp-inner lp-hero-row">
            <div className="lp-hero-copy">
              <Reveal as="p" className="lp-kicker">Prescription review · Demonstration build</Reveal>
              <Reveal delay={0.04} as="h1" id="hero-title">
                Read the prescription. <em>Then check what it adds up to.</em>
              </Reveal>
              <Reveal delay={0.08} as="p" className="lp-hero-text">{BRAND.description}</Reveal>
              <Reveal delay={0.12} className="lp-hero-ctas">
                <Link to={section('sign-in')} className="lp-btn lp-btn-primary">Sign in to the workspace</Link>
                {details && <Link to={section('how-to-use')} className="lp-link">How it works <ArrowRight size={16} /></Link>}
              </Reveal>
              <Reveal delay={0.16} as="dl" className="lp-facts">
                <div><dt>Input</dt><dd>PDF, Word, photo or typed text</dd></div>
                <div><dt>Views</dt><dd>Patient and Doctor</dd></div>
                <div><dt>Output</dt><dd>Printable PDF report</dd></div>
              </Reveal>
            </div>

            <div className="lp-hero-card-wrap">
              <Reveal id={details ? 'sign-in' : undefined} tabIndex={details ? -1 : undefined} className="lp-auth-card" delay={0.08}>
                <h2>{title}</h2>
                <p className="lp-auth-sub">{subtitle}</p>
                <div className="lp-demo-note">
                  <FlaskConical size={16} />
                  <p><strong>Demo account.</strong> Use fictional details to explore the workspace.</p>
                </div>
                <div className="mt-5">{children}</div>
                <p className="mt-5 text-sm text-muted">{footer}</p>
              </Reveal>
            </div>
          </div>
        </section>

        {details && <AuthDetails />}
      </main>

      <footer className="lp-footer">
        <div className="lp-inner lp-footer-grid">
          <div>
            <Logo />
            <p className="lp-footer-text">Prescription review and drug interaction checks. For demonstration only.</p>
          </div>
          <div>
            <h3>Product</h3>
            <ul>
              <li><Link to={section('features')}>Features</Link></li>
              <li><Link to={section('how-to-use')}>How it works</Link></li>
              <li><Link to={section('views')}>Report views</Link></li>
            </ul>
          </div>
          <div>
            <h3>Account</h3>
            <ul>
              <li><Link to="/login">Sign in</Link></li>
              <li><Link to="/register">Create account</Link></li>
            </ul>
          </div>
        </div>
        <div className="lp-inner lp-footer-bottom">
          <p>{BRAND.disclaimer}</p>
          <p>© {YEAR} {BRAND.name}</p>
        </div>
      </footer>
    </div>
  )
}

function AuthDetails() {
  return (
    <>
      <section id="features" className="lp-section" aria-labelledby="features-title">
        <div className="lp-inner">
          <SectionHeading number="01" label="What it does" title="From a prescription to a report you can take to your pharmacist." text="Each step is shown to you before the next one runs, so nothing is checked against medicines you haven’t confirmed." />
          <div className="lp-features">
            {features.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} className="lp-feature" delay={(i % 3) * 0.05}>
                <Icon className="lp-feature-icon" size={20} strokeWidth={1.6} />
                <h3>{title}</h3>
                <p>{text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="how-to-use" className="lp-section lp-section-tint" aria-labelledby="how-title">
        <div className="lp-inner">
          <SectionHeading number="02" label="How it works" title="Three steps, in this order." />
          <ol className="lp-steps">
            {reviewSteps.map(({ title, detail, icon: Icon }, index) => (
              <Reveal as="li" key={title} className="lp-step" delay={index * 0.06}>
                <span className="lp-step-num">{index + 1}</span>
                <div>
                  <h3><Icon size={17} strokeWidth={1.7} /> {title}</h3>
                  <p>{detail}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section id="views" className="lp-section" aria-labelledby="views-title">
        <div className="lp-inner">
          <SectionHeading number="03" label="Report views" title="The same findings, written for two readers." text="Switch between a plain-language summary and a detailed clinical view at any time." />
          <Reveal className="lp-rx">
            <span className="lp-rx-mark" aria-hidden>℞</span>
            <div>
              <p className="lp-rx-label">Sample prescription</p>
              <p className="lp-rx-meds">Warfarin 5 mg once daily · Aspirin 75 mg once daily · Ibuprofen 400 mg as needed</p>
            </div>
            <p className="lp-rx-result"><b>3</b> interactions found · <b className="lp-sev-high">2 high</b></p>
          </Reveal>
          <div className="lp-views">
            <Reveal className="lp-view-card">
              <div className="lp-view-head">
                <UserRound className="lp-feature-icon" size={20} strokeWidth={1.6} />
                <div><h3>Patient View</h3><p>Plain language, in English or Urdu.</p></div>
              </div>
              <article className="lp-finding">
                <p className="lp-finding-title"><span className="lp-sev lp-sev-high">High</span> Warfarin + Aspirin</p>
                <p>Both medicines affect how your blood clots. Taking them together may make bleeding more likely.</p>
                <p className="urdu lp-urdu" dir="rtl" lang="ur">یہ دونوں دوائیں خون کے جمنے پر اثر ڈالتی ہیں۔ انہیں ایک ساتھ لینے سے خون بہنے کا امکان بڑھ سکتا ہے۔</p>
                <div className="lp-watch">
                  <p className="lp-watch-label">Tell your doctor if you notice</p>
                  <ul><li>Unusual bruising</li><li>Blood in urine or stool</li><li>Black or tarry stools</li></ul>
                </div>
                <p className="lp-advice">Do not change doses without medical advice.</p>
              </article>
            </Reveal>
            <Reveal className="lp-view-card" delay={0.06}>
              <div className="lp-view-head">
                <Stethoscope className="lp-feature-icon" size={20} strokeWidth={1.6} />
                <div><h3>Doctor View</h3><p>Every pair, with mechanism and monitoring.</p></div>
              </div>
              <div className="lp-table-wrap">
                <table className="lp-table">
                  <thead><tr><th scope="col">Pair</th><th scope="col">Severity</th><th scope="col">Type</th><th scope="col">Monitor</th></tr></thead>
                  <tbody>
                    <tr><td>Warfarin + Aspirin</td><td><span className="lp-sev lp-sev-high">High</span></td><td>PD</td><td>INR, bleeding</td></tr>
                    <tr><td>Warfarin + Ibuprofen</td><td><span className="lp-sev lp-sev-high">High</span></td><td>PD</td><td>INR, GI bleeding</td></tr>
                    <tr><td>Aspirin + Ibuprofen</td><td><span className="lp-sev lp-sev-mod">Moderate</span></td><td>PD</td><td>GI symptoms</td></tr>
                  </tbody>
                </table>
              </div>
              <dl className="lp-mech">
                <div><dt>Mechanism</dt><dd>Additive anticoagulant and antiplatelet effects; aspirin may also irritate the gastric mucosa.</dd></div>
                <div><dt>Consequence</dt><dd>Potential for clinically significant haemorrhage.</dd></div>
              </dl>
            </Reveal>
          </div>
          <Reveal className="lp-disclaimer">
            <Info size={18} />
            <p><strong>For demonstration.</strong> The app uses sample interaction records. Use fictional prescriptions and discuss medication decisions with a doctor or pharmacist.</p>
          </Reveal>
        </div>
      </section>

      <section className="lp-inner lp-cta-wrap" aria-labelledby="cta-title">
        <Reveal className="lp-cta">
          <div className="lp-cta-copy">
            <h2 id="cta-title">Try it with a sample prescription.</h2>
            <p>The demo account comes with four fictional prescriptions you can run straight away.</p>
          </div>
          <div className="lp-cta-actions">
            <Link to={section('sign-in')} className="lp-btn lp-btn-light">Sign in</Link>
            <Link to="/register" className="lp-btn lp-btn-outline-light">Create account</Link>
          </div>
        </Reveal>
      </section>
    </>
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
      details
      title="Welcome back"
      subtitle="Sign in to continue to your analyses"
      footer={<>Don't have an account? <Link to="/register" className="font-semibold text-accent-text hover:underline">Sign up</Link></>}
    >
      <form onSubmit={submit} className="space-y-3.5" aria-label="Sign in" noValidate>
        <Field label="Email">{(id) => <Input id={id} type="email" autoComplete="email" value={form.email} onChange={set('email')} placeholder="you@example.com" />}</Field>
        <Field label="Password">{(id) => <Input id={id} type="password" autoComplete="current-password" value={form.password} onChange={set('password')} placeholder="••••••" />}</Field>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] font-medium">Sign in as</span>
          <Segmented size="sm" value={form.role} onChange={set('role')} options={roleOptions} />
        </div>
        {error && <p className="lp-error" role="alert">{error}</p>}
        <Button type="submit" variant="primary" size="lg" className="auth-primary-button w-full">Sign in</Button>
        <div className="flex items-center gap-3 py-1 text-xs text-faint">
          <span className="h-px flex-1 bg-line" /> OR <span className="h-px flex-1 bg-line" />
        </div>
        <Button
          type="button"
          size="lg"
          className="lp-demo-button w-full"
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

function RegistrationForm() {
  const { form, set, submit, error } = useAuthForm('register')
  return (
    <form onSubmit={submit} className="space-y-3.5" aria-label="Create account" noValidate>
      <Field label="Full name">{(id) => <Input id={id} autoComplete="name" value={form.name} onChange={set('name')} placeholder="Your name" />}</Field>
      <Field label="Email">{(id) => <Input id={id} type="email" autoComplete="email" value={form.email} onChange={set('email')} placeholder="you@example.com" />}</Field>
      <Field label="Password" hint="At least 6 characters.">
        {(id) => <Input id={id} type="password" autoComplete="new-password" value={form.password} onChange={set('password')} placeholder="••••••" />}
      </Field>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium">Account role</span>
        <Segmented size="sm" value={form.role} onChange={set('role')} options={roleOptions} />
      </div>
      {error && <p className="lp-error" role="alert">{error}</p>}
      <Button type="submit" variant="primary" size="lg" className="auth-primary-button w-full">Create account</Button>
    </form>
  )
}

export function Register() {
  return (
    <AuthShell
      title="Create your account"
      subtitle="Start a prescription review in the demo workspace"
      footer={<>Already have an account? <Link to="/login" className="font-semibold text-accent-text hover:underline">Sign in</Link></>}
    >
      <RegistrationForm />
    </AuthShell>
  )
}
