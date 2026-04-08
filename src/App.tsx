import { HashRouter, Routes, Route } from 'react-router-dom';
import { ActionsProvider } from '@/context/ActionsContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Layout } from '@/components/Layout';
import DashboardOverview from '@/pages/DashboardOverview';
import AdminPage from '@/pages/AdminPage';
import PersonalPage from '@/pages/PersonalPage';
import AusruestungskatalogPage from '@/pages/AusruestungskatalogPage';
import AusruestungsbestandPage from '@/pages/AusruestungsbestandPage';
import AusgabeRueckgabePage from '@/pages/AusgabeRueckgabePage';
import WartungInspektionPage from '@/pages/WartungInspektionPage';

export default function App() {
  return (
    <ErrorBoundary>
      <HashRouter>
        <ActionsProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<DashboardOverview />} />
              <Route path="personal" element={<PersonalPage />} />
              <Route path="ausruestungskatalog" element={<AusruestungskatalogPage />} />
              <Route path="ausruestungsbestand" element={<AusruestungsbestandPage />} />
              <Route path="ausgabe-&-rueckgabe" element={<AusgabeRueckgabePage />} />
              <Route path="wartung-&-inspektion" element={<WartungInspektionPage />} />
              <Route path="admin" element={<AdminPage />} />
            </Route>
          </Routes>
        </ActionsProvider>
      </HashRouter>
    </ErrorBoundary>
  );
}
