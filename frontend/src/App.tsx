import { useState } from 'react'
import Sidebar from './components/Sidebar'
import WeighingDashboard from './components/WeighingDashboard'
import HistoryTable from './components/HistoryTable'
import SettingsView from './components/SettingsView'
import CustomerView from './components/CustomerView'

function App() {
  const [activeTab, setActiveTab] = useState('dashboard')

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500/30">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1 h-screen overflow-y-auto bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-900/10 via-slate-950 to-slate-950">
        {activeTab === 'dashboard' && <WeighingDashboard />}
        {activeTab === 'history' && <HistoryTable />}
        {activeTab === 'customers' && <CustomerView />}
        {activeTab === 'settings' && <SettingsView />}
      </main>
    </div>
  )
}

export default App
