import { HashRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { ProgressProvider } from './context/ProgressContext';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Learn } from './pages/Learn';
import { CardDetail } from './pages/CardDetail';
import { VisualLesson } from './pages/VisualLesson';
import { GuidedJourney } from './pages/GuidedJourney';
import { ProjectsPage } from './pages/Projects';
import { DecisionsPage } from './pages/Decisions';
import { Review } from './pages/Review';
import { LabDetailPage, LabListPage } from './pages/Labs';
import { MockInterview } from './pages/Mock';
import { SettingsPage } from './pages/Settings';
import { FieldGuide } from './pages/FieldGuide';
import { GlossaryPage, TermDetailPage } from './pages/Glossary';
import { AtlasDetailPage, AtlasPage } from './pages/Atlas';
import { EmptyState } from './components/ui';

function NotFound() {
  return (
    <EmptyState
      icon={<Compass size={28} />}
      title="This route is off the point cloud"
      action={
        <Link to="/" className="btn btn-primary">
          Return to dashboard
        </Link>
      }
    >
      The route does not exist. Use the navigation menu to get back to the curriculum.
    </EmptyState>
  );
}

export default function App() {
  return (
    <ProgressProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="journey" element={<GuidedJourney />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="decisions" element={<DecisionsPage />} />
            <Route path="learn" element={<Learn />} />
            <Route path="learn/:cardId/visual" element={<VisualLesson />} />
            <Route path="learn/:cardId" element={<CardDetail />} />
            <Route path="field-guide" element={<FieldGuide />} />
            <Route path="playbook" element={<Navigate to="/field-guide" replace />} />
            <Route path="review" element={<Review />} />
            <Route path="labs" element={<LabListPage />} />
            <Route path="labs/:kind" element={<LabListPage />} />
            <Route path="labs/:kind/:labId" element={<LabDetailPage />} />
            <Route path="glossary" element={<GlossaryPage />} />
            <Route path="glossary/:termId" element={<TermDetailPage />} />
            <Route path="atlas" element={<AtlasPage />} />
            <Route path="atlas/:entryId" element={<AtlasDetailPage />} />
            <Route path="mock" element={<MockInterview />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </HashRouter>
    </ProgressProvider>
  );
}
