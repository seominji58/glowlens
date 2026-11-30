import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { AuthModal } from './components/AuthModal';
import { Header } from './components/Header';
import { BEAUTY_PRODUCTS } from './data/products';
import { useAuth } from './hooks/useAuth';
import { useGlowLensStore } from './hooks/useGlowLensStore';
import { DetailPage } from './pages/DetailPage';
import { PouchPage } from './pages/PouchPage';
import { QuizPage } from './pages/QuizPage';
import { ResultsPage } from './pages/ResultsPage';
import type {
  AppTab,
  BeautyProduct,
  CatalogFilters,
  QuizProfile,
} from './types/curation';

const DEFAULT_FILTERS: CatalogFilters = {
  line: 'all',
  category: 'all',
  veganOnly: false,
  fragranceFreeOnly: false,
  hypoallergenicOnly: false,
  personalColorMatchOnly: false,
  sortBy: 'match',
};

export function App() {
  const { user, signIn, signUp, signInDemo, signOut } = useAuth();
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup' | null>(null);

  const {
    profile,
    setProfile,
    pouchItems,
    togglePouchItem,
    removePouchItem,
    updatePouchOpenedDate,
    isInPouch,
    routineSteps,
    toggleRoutineStep,
    addProductToRoutine,
    skinLogs,
    addSkinLog,
    deleteSkinLog,
    streakDays,
  } = useGlowLensStore(user?.id ?? null);

  const [activeTab, setActiveTab] = useState<AppTab>('quiz');
  const [detailProductId, setDetailProductId] = useState<string>(
    BEAUTY_PRODUCTS[0]?.id ?? '',
  );
  const [filters, setFilters] = useState<CatalogFilters>(DEFAULT_FILTERS);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab, detailProductId]);

  const handleNavigate = (tab: Exclude<AppTab, 'detail'>) => {
    setActiveTab(tab);
  };

  const handleSubmitQuiz = () => {
    setActiveTab('results');
  };

  const handleApplyPreset = (presetProfile: QuizProfile) => {
    setProfile(presetProfile);
    setFilters(DEFAULT_FILTERS);
    setActiveTab('results');
  };

  const handleSelectProduct = (productId: string) => {
    setDetailProductId(productId);
    setActiveTab('detail');
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const handleAddRoutineStep = (period: 'AM' | 'PM', product: BeautyProduct) => {
    addProductToRoutine(product, period);
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-ivory text-charcoal flex flex-col">
      <Header
        activeTab={activeTab}
        pouchCount={pouchItems.length}
        user={user}
        onNavigate={handleNavigate}
        onOpenAuth={(mode) => setAuthModalMode(mode)}
        onSignOut={signOut}
      />

      <main className="flex-1 w-full min-w-0 max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-9">
        {activeTab === 'quiz' && (
          <QuizPage
            profile={profile}
            onUpdateProfile={setProfile}
            onSubmitQuiz={handleSubmitQuiz}
            onApplyPreset={handleApplyPreset}
          />
        )}

        {activeTab === 'results' && (
          <ResultsPage
            profile={profile}
            filters={filters}
            onUpdateFilters={setFilters}
            onResetFilters={handleResetFilters}
            onRetakeQuiz={() => setActiveTab('quiz')}
            onSelectProduct={handleSelectProduct}
            isInPouch={isInPouch}
            onTogglePouch={togglePouchItem}
          />
        )}

        {activeTab === 'detail' && (
          <DetailPage
            productId={detailProductId}
            profile={profile}
            isInPouch={isInPouch(detailProductId)}
            onTogglePouch={togglePouchItem}
            onAddRoutineStep={handleAddRoutineStep}
            onBackToResults={() => setActiveTab('results')}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {activeTab === 'pouch' && (
          <PouchPage
            user={user}
            pouchItems={pouchItems}
            routineSteps={routineSteps}
            skinLogs={skinLogs}
            streakDays={streakDays}
            onOpenAuth={(mode) => setAuthModalMode(mode)}
            onRemovePouchItem={removePouchItem}
            onUpdateOpenedDate={updatePouchOpenedDate}
            onToggleRoutineStep={toggleRoutineStep}
            onAddSkinLog={addSkinLog}
            onDeleteSkinLog={deleteSkinLog}
            onSelectProduct={handleSelectProduct}
            onBrowseResults={() => setActiveTab('results')}
          />
        )}
      </main>

      {authModalMode && (
        <AuthModal
          initialMode={authModalMode}
          onClose={() => setAuthModalMode(null)}
          onSignIn={signIn}
          onSignUp={signUp}
          onDemoLogin={signInDemo}
        />
      )}

      <footer className="mt-12 border-t border-hairline bg-sand/45">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-rosegold" />
            <span className="font-editorial text-lg font-semibold text-charcoal">
              GlowLens
            </span>
            <span className="text-xs text-charcoal-muted ml-1">
              기초·색조 퍼스널 뷰티 큐레이션 &amp; 데일리 루틴 다이어리
            </span>
          </div>
          <p className="text-xs text-charcoal-muted leading-relaxed">
            비의료 뷰티 큐레이션 서비스 · 본 서비스의 제품 추천 및 성분·루틴 안내는 의학적 진단이나 치료를 대체하지 않습니다.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
