import { ArrowRight, ScanLine, ShieldCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import Button from '../components/Button.jsx'
import Card, { CardBody } from '../components/Card.jsx'
import Input from '../components/Input.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import useToast from '../hooks/useToast.js'
import { DEMO_PASSWORD, demoFaculty, demoStudents } from '../mock/demoData.js'

const initialCredentials = { email: '', password: '' }

export default function LoginPage() {
  const navigate = useNavigate()
  const { login, isMock } = useAuth()
  const { toast } = useToast()
  const [credentials, setCredentials] = useState(initialCredentials)
  const [loading, setLoading] = useState(false)

  function fillDemoCredentials(email) { setCredentials({ email, password: DEMO_PASSWORD }) }

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    try {
      const user = await login(credentials)
      toast.success(`Welcome back, ${user.name.split(' ')[0]}.`, { title: 'Signed in' })
      navigate(user.role === 'faculty' ? '/faculty' : '/student', { replace: true })
    } catch (error) {
      toast.error(error.message, { title: 'Could not sign in' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-shell">
        <Link className="workspace-brand auth-brand" to="/login"><span className="workspace-brand__mark"><ScanLine size={19} /></span><span>gate<span className="workspace-brand__accent">flow</span></span></Link>
        <Card className="auth-card" raised>
          <CardBody>
            <div className="auth-heading"><div className="auth-icon"><ShieldCheck size={22} /></div><p className="page-eyebrow">WELCOME BACK</p><h1 className="auth-title">Sign in to Gate-Flow</h1><p className="auth-copy">Your events and check-ins, ready when you are.</p></div>
            <form className="stack-form" onSubmit={handleSubmit}>
              <Input label="Email address" type="email" name="email" placeholder="you@university.edu" autoComplete="email" value={credentials.email} onChange={(event) => setCredentials({ ...credentials, email: event.target.value })} required />
              <Input label="Password" type="password" name="password" placeholder="Enter your password" autoComplete="current-password" value={credentials.password} onChange={(event) => setCredentials({ ...credentials, password: event.target.value })} required />
              <Button type="submit" fullWidth loading={loading} loadingText="Signing in">Sign in <ArrowRight size={16} /></Button>
            </form>
            {isMock && <div className="demo-accounts"><p>Try a demo account</p><div><button type="button" onClick={() => fillDemoCredentials(demoFaculty.email)}>Faculty demo</button><button type="button" onClick={() => fillDemoCredentials(demoStudents[0].email)}>Student demo</button></div><span>Password: <strong>{DEMO_PASSWORD}</strong></span></div>}
            <p className="auth-switch">New to Gate-Flow? <Link to="/register">Create an account</Link></p>
          </CardBody>
        </Card>
        <p className="auth-footnote">Simple, secure event check-in for your campus.</p>
      </div>
    </main>
  )
}
