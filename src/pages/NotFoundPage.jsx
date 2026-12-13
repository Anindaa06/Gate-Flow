import { ArrowLeft, ScanLine } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return <main className="not-found-page"><Link className="workspace-brand" to="/login"><span className="workspace-brand__mark"><ScanLine size={19} /></span><span>gate<span className="workspace-brand__accent">flow</span></span></Link><div className="not-found-content"><span className="not-found-code">404</span><p className="page-eyebrow">THIS PAGE IS OFF THE MAP</p><h1>We can’t find that page.</h1><p>It may have moved, or the link may be out of date. Let’s get you back to the right place.</p><Link className="gf-button gf-button--primary" to="/login"><ArrowLeft size={16} /> Back to sign in</Link></div></main>
}
