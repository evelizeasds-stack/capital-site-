import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import AdminLayout from './components/AdminLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import WhitelistPage from './pages/WhitelistPage.jsx';
import CandidatePanelPage from './pages/CandidatePanelPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import DemoAdminPage from './pages/DemoAdminPage.jsx';
import AdminDashboardPage from './pages/admin/AdminDashboardPage.jsx';
import AdminApplicationsPage from './pages/admin/AdminApplicationsPage.jsx';
import AdminApplicationDetailPage from './pages/admin/AdminApplicationDetailPage.jsx';
import AdminAuditPage from './pages/admin/AdminAuditPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/whitelist" element={<WhitelistPage />} />
          <Route path="/painel" element={<CandidatePanelPage />} />
        </Route>

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="candidaturas" element={<AdminApplicationsPage />} />
          <Route path="candidaturas/:id" element={<AdminApplicationDetailPage />} />
          <Route path="auditoria" element={<AdminAuditPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route path="/demo/admin" element={<DemoAdminPage />} />

        <Route element={<Layout />}>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
