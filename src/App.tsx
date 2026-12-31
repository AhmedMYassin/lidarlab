import { HashRouter, Link, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { cards, families, visualLessonsById } from '../content';
import { ProgressProvider } from './context/ProgressContext';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Learn } from './pages/Learn';
import { CardLesson } from './pages/CardLesson';
import { ProjectsPage } from './pages/Projects';
import { DecisionsPage } from './pages/Decisions';
import { LabDetailPage, LabListPage } from './pages/Labs';
import { MockInterview } from './pages/Mock';
import { SettingsPage } from './pages/Settings';
import { StudyPlanPage } from './pages/StudyPlan';
import { GlossaryPage, TermDetailPage } from './pages/Glossary';
import { AtlasDetailPage, AtlasPage } from './pages/Atlas';
import { EmptyState } from './components/ui';

function LegacyVisualRedirect() {
  const { cardId } = useParams<{ cardId: string }>();
  return <Navigate to={`/roadmap/${cardId ?? ''}`} replace />;
}

function LegacyLearnRedirect() {
  const { cardId } = useParams<{ cardId: string }>();
  return <Navigate to={`/roadmap/${cardId ?? ''}`} replace />;
}

function LegacyLearnVisualRedirect() {
  const { cardId } = useParams<{ cardId: string }>();
  return <Navigate to={`/roadmap/${cardId ?? ''}`} replace />;
}

function LegacyWalkthroughRedirect() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const lesson = lessonId ? visualLessonsById.get(lessonId) : undefined;
  const familyId = lesson?.familyId ?? lessonId;
  const firstCard = cards
    .filter((card) => card.familyId === familyId)
    .sort((a, b) => a.step - b.step)[0];
  const target = lesson?.anchorCardId ?? firstCard?.id;
  return <Navigate to={target ? `/roadmap/${target}` : '/roadmap'} replace />;
}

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
            <Route path="journey" element={<Navigate to="/roadmap" replace />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="decisions" element={<DecisionsPage />} />
            <Route path="roadmap" element={<Learn />} />
            <Route path="roadmap/:cardId/visual" element={<LegacyVisualRedirect />} />
            <Route path="roadmap/:cardId" element={<CardLesson />} />
            <Route path="learn" element={<Navigate to="/roadmap" replace />} />
            <Route path="learn/:cardId/visual" element={<LegacyLearnVisualRedirect />} />
            <Route path="learn/:cardId" element={<LegacyLearnRedirect />} />
            <Route path="walkthrough/:lessonId" element={<LegacyWalkthroughRedirect />} />
            <Route path="labs" element={<LabListPage />} />
            <Route path="labs/:kind" element={<LabListPage />} />
            <Route path="labs/:kind/:labId" element={<LabDetailPage />} />
            <Route path="glossary" element={<GlossaryPage />} />
            <Route path="glossary/:termId" element={<TermDetailPage />} />
            <Route path="atlas" element={<AtlasPage />} />
            <Route path="atlas/:entryId" element={<AtlasDetailPage />} />
            <Route path="mock" element={<MockInterview />} />
            <Route path="plan" element={<StudyPlanPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </HashRouter>
    </ProgressProvider>
  );
}
