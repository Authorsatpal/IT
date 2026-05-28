import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import AppLayout from '@/components/layout/AppLayout';
import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import DashboardPage from '@/pages/app/DashboardPage';
import IncomePage from '@/pages/app/IncomePage';
import ExpensesPage from '@/pages/app/ExpensesPage';
import EMIPage from '@/pages/app/EMIPage';
import CardsPage from '@/pages/app/CardsPage';
import SavingsPage from '@/pages/app/SavingsPage';
import P2PPage from '@/pages/app/P2PPage';
import CalculatorsPage from '@/pages/app/CalculatorsPage';
import ReportsPage from '@/pages/app/ReportsPage';
import AuditPage from '@/pages/app/AuditPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

function GuestRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  return !isAuthenticated ? <>{children}</> : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />
        <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route index element={<DashboardPage />} />
          <Route path="income" element={<IncomePage />} />
          <Route path="expenses" element={<ExpensesPage />} />
          <Route path="emi" element={<EMIPage />} />
          <Route path="cards" element={<CardsPage />} />
          <Route path="savings" element={<SavingsPage />} />
          <Route path="p2p" element={<P2PPage />} />
          <Route path="calculators" element={<CalculatorsPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="audit" element={<AuditPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
