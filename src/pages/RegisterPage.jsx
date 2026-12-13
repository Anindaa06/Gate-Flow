import { ArrowRight, ScanLine, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../components/Button.jsx'
import Card, { CardBody } from '../components/Card.jsx'
import Input from '../components/Input.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import useToast from '../hooks/useToast.js'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const { toast } = useToast()
  const [role, setRole] = useState('student')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setLoading(true)
    try {
      const user = await register({
        name: form.get('name'),
        email: form.get('email'),
        password: form.get('password'),
        role,
        rollNumber: form.get('rollNumber'),
      })
      toast.success(`Your ${user.role} account is ready.`, { title: 'Welcome to Gate-Flow' })
      navigate(user.role === 'faculty' ? '/faculty' : '/student', { replace: true })
    } catch (error) {
      toast.error(error.message, { title: 'Could not create account' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-shell auth-shell--register">
        <Link className="workspace-brand auth-brand" to="/login"><span className="workspace-brand__mark"><ScanLine size={19} /></span><span>gate<span className="workspace-brand__accent">flow</span></span></Link>
        <Card className="auth-card" raised>
          <CardBody>
            <div className="auth-heading"><div className="auth-icon"><UserPlus size={22} /></div><p className="page-eyebrow">GET STARTED</p><h1 className="auth-title">Create your account</h1><p className="auth-copy">Join your campus events in just a few steps.</p></div>
            <form className="stack-form" onSubmit={handleSubmit}>
              <Input label="Full name" name="name" placeholder="Jamie Smith" autoComplete="name" required />
              <Input label="University email" type="email" name="email" placeholder="you@university.edu" autoComplete="email" required />
              <div className="gf-input-field"><label className="gf-input-label" htmlFor="account-role">I’m registering as</label><select id="account-role" className="gf-input-control gf-input-select" value={role} onChange={(event) => setRole(event.target.value)}><option value="student">Student</option><option value="faculty">Faculty</option></select></div>
              {role === 'student' && <Input label="Student roll number" name="rollNumber" placeholder="e.g. 24CS1042" autoComplete="off" required />}
              <Input label="Create password" type="password" name="password" placeholder="At least 8 characters" autoComplete="new-password" minLength={8} required />
              <Button type="submit" fullWidth loading={loading} loadingText="Creating account">Create account <ArrowRight size={16} /></Button>
            </form>
            <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
          </CardBody>
        </Card>
        <p className="auth-footnote">Simple, secure event check-in for your campus.</p>
      </div>
    </main>
  )
}
