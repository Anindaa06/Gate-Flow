import { ArrowLeft, Check, HelpCircle, QrCode, ScanLine, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import Badge from '../components/Badge.jsx'
import Button from '../components/Button.jsx'
import Card, { CardBody } from '../components/Card.jsx'
import PageHeading from '../components/PageHeading.jsx'
import useToast from '../hooks/useToast.js'

export default function ScanPage() {
  const { toast } = useToast()
  function simulateCheckIn() { toast.success('Your attendance is confirmed for Fall Orientation.', { title: 'You’re checked in' }) }
  return (
    <>
      <Link className="back-link" to="/student"><ArrowLeft size={16} /> Back to events</Link>
      <PageHeading eyebrow="QUICK CHECK-IN" title="Scan your event ticket" description="Show your ticket QR to the event team, or use the demo check-in below." />
      <div className="scan-layout"><Card className="scan-card"><CardBody><div className="scan-camera-placeholder"><div className="scan-corners"><span/><span/><span/><span/></div><div className="scan-camera-icon"><ScanLine size={35} /></div><strong>Ready to scan</strong><span>Position your event QR code inside the frame.</span><div className="scan-demo-mark"><QrCode size={16} /> Camera access is not enabled in this preview</div></div><Button fullWidth onClick={simulateCheckIn}><Check size={17} /> Simulate successful check-in</Button></CardBody></Card>
        <aside className="scan-side"><div className="scan-side-heading"><span className="scan-side-icon"><ShieldCheck size={18} /></span><div><strong>Quick & secure</strong><p>Your QR code is unique to your ticket.</p></div></div><div className="scan-event-mini"><span className="page-eyebrow">YOUR NEXT EVENT</span><strong>Fall Orientation</strong><span>Today · North Campus Main Hall</span><Badge variant="success">Registration confirmed</Badge></div><div className="scan-help"><HelpCircle size={17} /><p>Having trouble? Ask the event team to look up your name at the welcome desk.</p></div></aside>
      </div>
    </>
  )
}
