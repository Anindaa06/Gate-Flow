
import { useState, useEffect, useCallback } from "react";
import {
  LayoutDashboard,
  Users,
  ScanLine,
  Ticket,
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  Bell,
  ArrowUpRight
} from "lucide-react";

import { QRCodeCanvas } from "qrcode.react";
import { Html5Qrcode } from "html5-qrcode";
import "./App.css";

// ======================================
// CAMERA QR SCANNER COMPONENT
// ======================================

function CameraScanner({ onScan }) {
  const [cameraError, setCameraError] = useState("");
  const [cameraReady, setCameraReady] = useState(false);

  useEffect(() => {
    const scanner = new Html5Qrcode("qr-reader");
    let active = true;
    let processing = false;

    async function startScanner() {
      try {
        const cameras = await Html5Qrcode.getCameras();

        if (!active) return;

        if (!cameras.length) {
          throw new Error("No camera found on this device.");
        }

        const backCamera =
          cameras.find(camera =>
            /back|rear|environment/i.test(camera.label)
          ) || cameras[0];

        await scanner.start(
          backCamera.id,
          {
            fps: 10,
            qrbox: { width: 250, height: 250 }
          },
          async (decodedText) => {
            if (!active || processing) return;

            processing = true;

            try {
              await scanner.stop();

              if (active) {
                onScan(decodedText);
              }
            } catch (error) {
              console.error("Scanner error:", error);
              processing = false;
            }
          },
          () => {}
        );

        if (active) {
          setCameraReady(true);
        }
      } catch (error) {
        console.error("Camera initialization error:", error);

        if (active) {
          setCameraError(
            error.message || "Unable to access camera."
          );
        }
      }
    }

    startScanner();

    return () => {
      active = false;

      if (scanner.isScanning) {
        scanner.stop().catch(console.error);
      }
    };
  }, [onScan]);

  return (
    <div className="camera-wrapper">
      <div id="qr-reader"></div>

      {cameraReady && (
        <p className="camera-status">
          <span className="live-dot"></span>
          Camera ready – Scan your ticket
        </p>
      )}

      {cameraError && (
        <div className="scan-message rejected">
          <XCircle />
          {cameraError}
        </div>
      )}
    </div>
  );
}

// ======================================
// MAIN APPLICATION
// ======================================

function App() {
  const [page, setPage] = useState("dashboard");

  const [students, setStudents] = useState([
    {
      id: "GF-1001",
      name: "Rahul Sharma",
      email: "rahul@example.com",
      status: "CHECKED IN"
    },
    {
      id: "GF-1002",
      name: "Priya Das",
      email: "priya@example.com",
      status: "ISSUED"
    },
    {
      id: "GF-1003",
      name: "Aman Kumar",
      email: "aman@example.com",
      status: "CHECKED IN"
    }
  ]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [ticket, setTicket] = useState(null);
  const [scanId, setScanId] = useState("");
  const [message, setMessage] = useState("");

  const checkedIn = students.filter(
    student => student.status === "CHECKED IN"
  ).length;

  // ======================================
  // REGISTER STUDENT
  // ======================================

  function registerStudent(e) {
    e.preventDefault();

    const newStudent = {
      id: "GF-" + Date.now(),
      name: name.trim(),
      email: email.trim(),
      status: "ISSUED"
    };

    setStudents(previous => [
      ...previous,
      newStudent
    ]);

    setTicket(newStudent);
    setName("");
    setEmail("");
  }

  // ======================================
  // VALIDATE TICKET
  // ======================================

  const validateTicket = useCallback((ticketId) => {
    const normalizedId = ticketId.trim();

    const student = students.find(
      student => student.id === normalizedId
    );

    if (!student) {
      setMessage("TICKET NOT FOUND");
      return;
    }

    if (student.status === "CHECKED IN") {
      setMessage("DUPLICATE ENTRY DETECTED");
      return;
    }

    setStudents(previous =>
      previous.map(student =>
        student.id === normalizedId
          ? { ...student, status: "CHECKED IN" }
          : student
      )
    );

    setMessage("ENTRY APPROVED");
  }, [students]);

  // ======================================
  // MANUAL TICKET VALIDATION
  // ======================================

  function simulateScan(e) {
    e.preventDefault();

    validateTicket(scanId);
    setScanId("");
  }

  // ======================================
  // NAVIGATION
  // ======================================

  const navigation = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: LayoutDashboard
    },
    {
      id: "register",
      label: "Registration",
      icon: Users
    },
    {
      id: "scanner",
      label: "QR Scanner",
      icon: ScanLine
    }
  ];

  // ======================================
  // USER INTERFACE
  // ======================================

  return (
    <div className="app-shell">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand">

          <div className="brand-icon">
            <ShieldCheck size={25} />
          </div>

          <div>
            <h2>GateFlow</h2>
            <span>SMART CAMPUS ENTRY</span>
          </div>

        </div>

        <p className="nav-heading">WORKSPACE</p>

        <nav>
          {navigation.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`nav-link ${
                  page === item.id ? "active" : ""
                }`}
                onClick={() => {
                  setPage(item.id);
                  setMessage("");
                  setTicket(null);
                }}
              >
                <Icon size={19} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">

          <div className="secure-badge">
            <ShieldCheck size={20} />

            <div>
              <strong>Secure Entry</strong>
              <small>GateFlow System</small>
            </div>
          </div>

          <p>© 2026 GateFlow</p>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        <header className="topbar">

          <div>
            <p className="breadcrumb">
              WORKSPACE / {page.toUpperCase()}
            </p>

            <h1>
              {page === "dashboard"
                ? "Event Dashboard"
                : page === "register"
                ? "Student Registration"
                : "QR Scanner"}
            </h1>
          </div>

          <div className="topbar-right">

            <button className="icon-button">
              <Bell size={20} />
            </button>

            <div className="avatar">A</div>

            <div className="admin-info">
              <strong>Admin</strong>
              <small>Event Organizer</small>
            </div>

          </div>

        </header>

        {/* ==================================
            DASHBOARD
        ================================== */}

        {page === "dashboard" && (

          <section className="page-content">

            <div className="welcome-banner">

              <div>

                <span className="live-label">
                  <span className="live-dot"></span>
                  EVENT LIVE
                </span>

                <h2>AWS Campus Tech Fest 2026</h2>

                <p>
                  Manage registrations and monitor campus entry.
                </p>

              </div>

              <Ticket size={65} />

            </div>

            {/* STATISTICS */}

            <div className="stats-grid">

              <div className="stat-card">

                <div className="stat-top">
                  <span>Total Registered</span>
                  <Users />
                </div>

                <h2>{students.length}</h2>

                <small>All event participants</small>

              </div>

              <div className="stat-card">

                <div className="stat-top">
                  <span>Checked In</span>
                  <CheckCircle2 />
                </div>

                <h2>{checkedIn}</h2>

                <small>Successfully entered</small>

              </div>

              <div className="stat-card">

                <div className="stat-top">
                  <span>Pending Entry</span>
                  <Clock />
                </div>

                <h2>{students.length - checkedIn}</h2>

                <small>Awaiting check-in</small>

              </div>

              <div className="stat-card">

                <div className="stat-top">
                  <span>Entry Rate</span>
                  <ArrowUpRight />
                </div>

                <h2>
                  {students.length
                    ? Math.round(
                        checkedIn / students.length * 100
                      )
                    : 0}%
                </h2>

                <small>Attendance percentage</small>

              </div>

            </div>

            {/* PARTICIPANTS */}

            <div className="section-heading">

              <div>
                <h2>Recent Participants</h2>
                <p>Latest event registration records</p>
              </div>

              <button
                className="primary-button"
                onClick={() => setPage("register")}
              >
                + Add Participant
              </button>

            </div>

            <div className="table-card">

              <div className="table-search">
                <Search size={18} />
                <span>Participant records</span>
              </div>

              <div className="table-scroll">

                <table>

                  <thead>
                    <tr>
                      <th>Ticket ID</th>
                      <th>Participant</th>
                      <th>Email</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>

                    {students.map(student => (

                      <tr key={student.id}>

                        <td>{student.id}</td>
                        <td>{student.name}</td>
                        <td>{student.email}</td>

                        <td>

                          <span
                            className={
                              student.status === "CHECKED IN"
                                ? "status success"
                                : "status pending"
                            }
                          >
                            {student.status}
                          </span>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            </div>

          </section>

        )}

        {/* ==================================
            REGISTRATION
        ================================== */}

        {page === "register" && (

          <section className="page-content">

            <div className="form-card">

              <h2>Register for Event</h2>

              <p>
                Enter participant details to generate a ticket.
              </p>

              <form onSubmit={registerStudent}>

                <label>Student Name</label>

                <input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Enter full name"
                  required
                />

                <label>College Email</label>

                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Enter email address"
                  required
                />

                <button className="primary-button">
                  Generate QR Ticket
                </button>

              </form>

              {ticket && (

                <div className="generated-ticket">

                  <h3>Ticket Generated</h3>

                  <QRCodeCanvas
                    value={ticket.id}
                    size={180}
                  />

                  <p>{ticket.name}</p>

                  <strong>{ticket.id}</strong>

                  <small>Demo ticket – local prototype</small>

                </div>

              )}

            </div>

          </section>

        )}

        {/* ==================================
            QR SCANNER
        ================================== */}

        {page === "scanner" && (

          <section className="page-content">

            <div className="form-card scanner-card">

              <ScanLine size={45} />

              <h2>Volunteer QR Scanner</h2>

              <p>
                Scan a participant's event ticket.
              </p>

              <CameraScanner
                onScan={validateTicket}
              />

              {message && (

                <div
                  className={
                    message === "ENTRY APPROVED"
                      ? "scan-message approved"
                      : "scan-message rejected"
                  }
                >

                  {message === "ENTRY APPROVED"
                    ? <CheckCircle2 />
                    : <XCircle />}

                  {message}

                </div>

              )}

              <div className="manual-scan">

                <p>Or enter Ticket ID manually</p>

                <form onSubmit={simulateScan}>

                  <input
                    value={scanId}
                    onChange={e => setScanId(e.target.value)}
                    placeholder="Example: GF-1002"
                    required
                  />

                  <button className="primary-button">
                    Validate Ticket
                  </button>

                </form>

              </div>

              <p className="demo-note">
                Demo mode: tickets are validated using local data.
              </p>

            </div>

          </section>

        )}

      </main>

    </div>
  );
}

export default App;
