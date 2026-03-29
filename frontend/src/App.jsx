import { useState } from 'react'
import RetailUser from './pages/FinSightAI.jsx'
import AdvisorApp from './pages/advisor.jsx'
import PMApp from './pages/pm.jsx'

export default function App() {
  const [userShell, setUserShell] = useState('retail')

  if (userShell === 'advisor') {
    return <AdvisorApp onUserSwitch={setUserShell} />
  }

  if (userShell === 'pm') {
    return <PMApp onUserSwitch={setUserShell} />
  }

  return <RetailUser onUserSwitch={setUserShell} />
}

