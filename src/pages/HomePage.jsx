import { ArrowRight, ScanLine } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageLayout from '../layouts/PageLayout.jsx'

export default function HomePage() {
  return (
    <PageLayout>
      <main className="welcome-card">
        <div className="brand-mark" aria-hidden="true"><ScanLine size={25} /></div>
        <p className="eyebrow">EVENT OPERATIONS</p>
        <h1>Every arrival,<br />right on time.</h1>
        <p className="intro">Gate-Flow makes event check-in quick and keeps your attendance picture live.</p>
        <Link className="primary-link" to="/check-in">Get started <ArrowRight size={17} /></Link>
        <span className="setup-note">Your check-in workspace is ready to set up.</span>
      </main>
    </PageLayout>
  )
}
