import { useAuth } from '../context/AuthContext'
import { ReceptionDeskDashboard } from '../components/dashboard/ReceptionDeskDashboard'
import { ResidentDashboard } from '../components/dashboard/ResidentDashboard'

export function Dashboard() {
  const { user } = useAuth()

  if (user?.role === 'building' || user?.role === 'reception') {
    return <ReceptionDeskDashboard />
  }

  return <ResidentDashboard />
}
