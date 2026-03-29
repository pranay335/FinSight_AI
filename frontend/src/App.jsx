import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import RetailUser from './pages/dashboard/FinSightAI'
import AdvisorApp from './pages/dashboard/advisor'
import PMApp from './pages/dashboard/pm'

function AppRoutes() {
  const navigate = useNavigate();

  const handleUserSwitch = (role) => {
    if (role === 'advisor') navigate('/dashboard/advisor');
    else if (role === 'pm') navigate('/dashboard/pm');
    else navigate('/dashboard/retail');
  };

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard/retail" element={<RetailUser onUserSwitch={handleUserSwitch} />} />
      <Route path="/dashboard/advisor" element={<AdvisorApp onUserSwitch={handleUserSwitch} />} />
      <Route path="/dashboard/pm" element={<PMApp onUserSwitch={handleUserSwitch} />} />
      <Route path="/dashboard" element={<Navigate to="/dashboard/retail" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
