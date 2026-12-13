import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import FacultyLayout from './layouts/FacultyLayout.jsx'
import StudentLayout from './layouts/StudentLayout.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import FacultyDashboardPage from './pages/FacultyDashboardPage.jsx'
import NewEventPage from './pages/NewEventPage.jsx'
import FacultyEventPage from './pages/FacultyEventPage.jsx'
import StudentEventsPage from './pages/StudentEventsPage.jsx'
import StudentEventPage from './pages/StudentEventPage.jsx'
import ScanPage from './pages/ScanPage.jsx'
import SyncStatusBanner from './offline/SyncStatusBanner.jsx'

export default function App() {
  return (
    <><SyncStatusBanner /><Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/faculty" element={<ProtectedRoute role="faculty"><FacultyLayout /></ProtectedRoute>}>
        <Route index element={<FacultyDashboardPage />} />
        <Route path="events/new" element={<NewEventPage />} />
        <Route path="events/:id" element={<FacultyEventPage />} />
      </Route>
      <Route path="/student" element={<ProtectedRoute role="student"><StudentLayout /></ProtectedRoute>}>
        <Route index element={<StudentEventsPage />} />
        <Route path="events/:id" element={<StudentEventPage />} />
        <Route path="scan" element={<ScanPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes></>
  )
}
