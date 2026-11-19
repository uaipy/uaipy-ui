import { DashboardLayout } from '../../components/dashboard/DashboardLayout'
import { AccountSummary } from './components/AccountSummary'
import { PreferencesPanel } from './components/PreferencesPanel'
import { ProfileForm } from './components/ProfileForm'
import { SecurityPanel } from './components/SecurityPanel'

export function SettingsPage() {
  return (
    <DashboardLayout
      activePage="settings"
      title="Configurações"
      description="Gerencie seus dados, segurança e preferências da conta"
    >
      <div className="dashboard-settings-grid">
        <div className="dashboard-settings-top">
          <ProfileForm />
          <AccountSummary />
        </div>
        <div className="dashboard-settings-bottom">
          <SecurityPanel />
          <PreferencesPanel />
        </div>
      </div>
    </DashboardLayout>
  )
}
