import React, { Suspense, lazy } from 'react';
import { SimulationProvider } from './engine/useSimulationStore';
import { useSimulation } from './engine/useSimulation';
import { AppShell } from './components/ui/AppShell';
import { ToastContainer } from './components/ui/ToastContainer';
import { HeroView } from './views/HeroView';

// Lazy-load heavy 3D workspace views so initial page load stays crisp
const ExplorerView = lazy(() =>
  import('./views/ExplorerView').then((m) => ({ default: m.ExplorerView }))
);
const MemoryXRayView = lazy(() =>
  import('./views/MemoryXRayView').then((m) => ({ default: m.MemoryXRayView }))
);
const SimulatorView = lazy(() =>
  import('./views/SimulatorView').then((m) => ({ default: m.SimulatorView }))
);
const CodeStudioView = lazy(() =>
  import('./views/CodeStudioView').then((m) => ({ default: m.CodeStudioView }))
);
const CallGraphView = lazy(() =>
  import('./views/CallGraphView').then((m) => ({ default: m.CallGraphView }))
);
const ProfilerView = lazy(() =>
  import('./views/ProfilerView').then((m) => ({ default: m.ProfilerView }))
);
const DemoLabView = lazy(() =>
  import('./views/DemoLabView').then((m) => ({ default: m.DemoLabView }))
);
const DocsView = lazy(() =>
  import('./views/DocsView').then((m) => ({ default: m.DocsView }))
);

const ViewLoadingFallback: React.FC = () => (
  <div className="flex-1 flex flex-col items-center justify-center p-12 gap-3">
    <div className="h-8 w-8 rounded-full border-2 border-rose-500 border-t-transparent animate-spin" />
    <p className="font-mono text-xs text-slate-400">Initializing 3D X-Ray Viewport...</p>
  </div>
);

const PageRouter: React.FC = () => {
  const { activePage } = useSimulation();

  return (
    <Suspense fallback={<ViewLoadingFallback />}>
      {activePage === 'home' && <HeroView />}
      {activePage === 'explorer' && <ExplorerView />}
      {activePage === 'memory' && <MemoryXRayView />}
      {activePage === 'simulator' && <SimulatorView />}
      {activePage === 'studio' && <CodeStudioView />}
      {activePage === 'callgraph' && <CallGraphView />}
      {activePage === 'profiler' && <ProfilerView />}
      {activePage === 'demolab' && <DemoLabView />}
      {activePage === 'docs' && <DocsView />}
    </Suspense>
  );
};

export function App() {
  return (
    <SimulationProvider>
      <AppShell>
        <PageRouter />
      </AppShell>
      <ToastContainer />
    </SimulationProvider>
  );
}

export default App;
