import { useState } from 'react'
import RetailUser from './pages/FinSightAI.jsx'
import AdvisorApp from './pages/advisor.jsx'

export default function App() {
  const [userShell, setUserShell] = useState('retail')

  if (userShell === 'advisor') {
    return <AdvisorApp onUserSwitch={setUserShell} />
  }

  return <RetailUser onUserSwitch={setUserShell} />
}

