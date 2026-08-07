import { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LandingView } from '@/features/appeal/LandingView';
import { WorkspaceView } from '@/features/appeal/WorkspaceView';
import { localAppealService } from '@/services/appeal-service';
import type { Case } from '@/data/models';

const queryClient = new QueryClient();

function AppContent() {
  const [view, setView] = useState<'landing' | 'workspace'>('landing');
  const [caseData, setCaseData] = useState<Case | null>(null);
  const [loading, setLoading] = useState(false);
  const openWorkspace = async () => { setLoading(true); const data = await localAppealService.getCase(); setCaseData(data); setView('workspace'); setLoading(false); };
  useEffect(() => { document.title = view === 'landing' ? 'Appealo — Healthcare appeals, made reviewable' : 'Appealo — Appeal workspace'; }, [view]);
  if (view === 'landing') return <><LandingView onOpenWorkspace={() => void openWorkspace()} />{loading && <div className="fixed inset-0 z-50 grid place-items-center bg-[#17324a]/10 backdrop-blur-[2px]" aria-live="polite"><div className="rounded-xl border border-[#dce9ed] bg-[#fffdfa] px-5 py-4 text-sm font-semibold text-[#256d78] shadow-xl">Opening sample case…</div></div>}</>;
  return caseData ? <WorkspaceView caseData={caseData} service={localAppealService} onBack={() => setView('landing')} /> : null;
}

function App() {
  return <QueryClientProvider client={queryClient}><TooltipProvider><AppContent /></TooltipProvider></QueryClientProvider>;
}

export default App;