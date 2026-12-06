import { lazy, Suspense, useEffect, useState } from 'react'
import { Check, Copy, Menu, X } from 'lucide-react'
import { HomeView } from './chapters/HomeView'
import { PageUpgradeMotion } from './components/PageUpgradeMotion'
import { loadState, saveState } from './lib/progress'
import { copyText } from './lib/browser'
import { useHashRoute } from './hooks/useHashRoute'

const Chapter1Brain = lazy(() => import('./chapters/Chapter1Brain'))
const Chapter2Breakthroughs = lazy(() => import('./chapters/Chapter2Breakthroughs'))
const Chapter3Heroes = lazy(() => import('./chapters/Chapter3Heroes'))
const Chapter4Prompt = lazy(() => import('./chapters/Chapter4Prompt'))
const Chapter5Maker = lazy(() => import('./chapters/Chapter5Maker'))
const Chapter6Glossary = lazy(() => import('./chapters/Chapter6Glossary'))
const UseCaseLibrary = lazy(() => import('./chapters/UseCaseLibrary'))

const ROUTES = ['home', 'ask', 'verify', 'build', 'ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'cases']
const LEGACY_ROUTE_MAP = {
  ch1: 'verify',
  ch2: 'verify',
  ch3: 'verify',
  ch4: 'ask',
  ch5: 'build',
  ch6: 'verify',
  cases: 'ask',
}

function PageLoading() {
  return <p className="py-12 text-center text-sm text-[#625F58]" role="status">正在加载内容…</p>
}

function App() {
  const [routeId, navigate] = useHashRoute(ROUTES, 'home')
  const activeId = LEGACY_ROUTE_MAP[routeId] || routeId
  const [progressState, setProgressState] = useState(loadState)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [selectedPrompt, setSelectedPrompt] = useState('')
  const [promptCopied, setPromptCopied] = useState(false)
  const [askTab, setAskTab] = useState('prompt')
  const [verifyTab, setVerifyTab] = useState('brain')
  const { completedChapters, completedAt, nickname } = progressState

  useEffect(() => {
    saveState(progressState)
  }, [progressState])

  useEffect(() => {
    document.title = activeId === 'home' ? 'AI 实战办公桌' : `${activeId === 'ask' ? '怎么把话说清楚' : activeId === 'verify' ? 'AI 说错怎么办' : '做页面和小工具'} · AI 实战办公桌`
    window.scrollTo(0, 0)
  }, [activeId])

  useEffect(() => {
    if (!mobileMenuOpen) return undefined
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setMobileMenuOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [mobileMenuOpen])

  const handleNavigate = (id, prompt) => {
    if (id === 'ask' && prompt) setSelectedPrompt(prompt)
    navigate(id)
    setMobileMenuOpen(false)
  }

  const copySelectedPrompt = async () => {
    if (await copyText(selectedPrompt)) {
      setPromptCopied(true)
      window.setTimeout(() => setPromptCopied(false), 1600)
    }
  }

  const handleComplete = (chapterId) => {
    setProgressState((previous) => {
      if (previous.completedChapters.includes(chapterId)) return previous
      return {
        ...previous,
        completedChapters: [...previous.completedChapters, chapterId],
        completedAt: { ...previous.completedAt, [chapterId]: new Date().toISOString() },
      }
    })
  }

  const setNickname = (name) => setProgressState((previous) => ({ ...previous, nickname: name }))
  const chapterProps = (chapterId) => ({
    isCompleted: completedChapters.includes(chapterId),
    onComplete: () => handleComplete(chapterId),
    onNext: undefined,
    nickname,
    setNickname,
    graduatedAt: completedAt.ch6,
    onNavigate: handleNavigate,
  })

  return (
    <div className="min-h-screen desk-surface text-[#1E1B18]">
      <header className="sticky top-0 z-40 bg-[#F5EFE3]/85 backdrop-blur-md border-b border-[#1E1B18]/8">
        <div className="mx-auto flex h-[70px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <button type="button" onClick={() => handleNavigate('home')} className="flex shrink-0 items-center gap-3 text-left font-bold tracking-tight cursor-pointer" aria-label="回到 AI 实战办公桌首页">
            <span className="w-2.5 h-2.5 rounded-[2px] bg-[#2C5545]" aria-hidden="true" />
            <span>AI 实战办公桌</span>
          </button>
          <nav className="hidden items-center gap-8 sm:flex" aria-label="主要导航">
            <button type="button" onClick={() => handleNavigate('ask')} className={`text-[15px] cursor-pointer transition-colors ${activeId === 'ask' ? 'font-semibold text-[#2C5545]' : 'text-[#625A50] hover:text-[#1E1B18]'}`}>怎么把话说清楚</button>
            <button type="button" onClick={() => handleNavigate('verify')} className={`text-[15px] cursor-pointer transition-colors ${activeId === 'verify' ? 'font-semibold text-[#2C5545]' : 'text-[#625A50] hover:text-[#1E1B18]'}`}>AI 说错怎么办</button>
            <button type="button" onClick={() => handleNavigate('build')} className={`text-[15px] cursor-pointer transition-colors ${activeId === 'build' ? 'font-semibold text-[#2C5545]' : 'text-[#625A50] hover:text-[#1E1B18]'}`}>做页面和小工具</button>
          </nav>
          <button type="button" className="inline-flex items-center justify-center p-2 sm:hidden cursor-pointer" onClick={() => setMobileMenuOpen((open) => !open)} aria-label={mobileMenuOpen ? '关闭导航菜单' : '打开导航菜单'} aria-expanded={mobileMenuOpen}>
            {mobileMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
        {mobileMenuOpen && (
          <nav className="absolute inset-x-0 top-[70px] z-50 flex flex-col gap-1 bg-[#F5EFE3] border-b border-[#1E1B18]/10 px-5 pb-4 sm:hidden" aria-label="移动端主要导航">
            <button type="button" onClick={() => handleNavigate('ask')} className="py-3 text-left font-medium">怎么把话说清楚</button>
            <button type="button" onClick={() => handleNavigate('verify')} className="py-3 text-left font-medium">AI 说错怎么办</button>
            <button type="button" onClick={() => handleNavigate('build')} className="py-3 text-left font-medium">做页面和小工具</button>
          </nav>
        )}
      </header>

      <main id="main-content" className="min-h-[calc(100vh-70px)]" tabIndex={-1}>
        {activeId === 'home' && <HomeView onNavigate={handleNavigate} completedChapters={completedChapters} />}

        {activeId === 'ask' && (
          <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 space-y-6">
            {selectedPrompt && (
              <aside className="flex flex-col gap-3 rounded-xl bg-[#FDFBF7] border border-[#1E1B18]/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between shadow-sm" aria-label="从办公桌带来的提问示例">
                <div className="min-w-0">
                  <p className="mb-1 text-xs font-semibold text-[#2C5545]">刚从办公桌带过来的提问示例</p>
                  <p className="whitespace-pre-line text-sm leading-6 text-[#1E1B18]">{selectedPrompt}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <button type="button" onClick={copySelectedPrompt} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2C5545] text-[#F7F4EC] text-xs font-semibold cursor-pointer">
                    {promptCopied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                    {promptCopied ? '已复制' : '一键复制'}
                  </button>
                  <button type="button" onClick={() => { setSelectedPrompt(''); setPromptCopied(false) }} className="text-xs text-[#625A50] hover:text-[#1E1B18] cursor-pointer" aria-label="关闭提问示例">关闭</button>
                </div>
              </aside>
            )}

            <div className="inline-flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#1E1B18]/6" role="tablist" aria-label="提问与工具模块">
              {[
                { id: 'prompt', label: '提问对比实验' },
                { id: 'templates', label: '25 个现成模板' },
                { id: 'tools', label: '按工作挑工具' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={askTab === tab.id}
                  onClick={() => setAskTab(tab.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
                    askTab === tab.id ? 'bg-[#FDFBF7] text-[#1E1B18] font-semibold shadow-sm' : 'text-[#625A50] hover:text-[#1E1B18]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <Suspense fallback={<PageLoading />}>
              {askTab === 'prompt' && <Chapter4Prompt {...chapterProps('ch4')} />}
              {askTab === 'templates' && <UseCaseLibrary />}
              {askTab === 'tools' && <Chapter3Heroes {...chapterProps('ch3')} />}
            </Suspense>
          </div>
        )}

        {activeId === 'verify' && (
          <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 space-y-6">
            <section className="rounded-xl bg-[#FDFBF7] border border-[#1E1B18]/10 p-5 sm:p-6 shadow-sm space-y-3">
              <h2 className="text-lg font-bold text-[#1E1B18]">遇到 AI 算错数、编造规定或答非所问时，照做这 3 步</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                <div className="p-3.5 rounded-lg bg-[#F4EFE6]">
                  <div className="font-semibold text-[#2C5545] mb-1">1. 要过程与出处</div>
                  <p className="text-[#4A443B]">追问一句“请列出计算步骤和依据的原文段落”，立刻现原形。</p>
                </div>
                <div className="p-3.5 rounded-lg bg-[#F4EFE6]">
                  <div className="font-semibold text-[#2C5545] mb-1">2. 关键数字回原件</div>
                  <p className="text-[#4A443B]">金额、汇总数与比率用表格公式或原始单据复核，不直接照抄。</p>
                </div>
                <div className="p-3.5 rounded-lg bg-[#F4EFE6]">
                  <div className="font-semibold text-[#2C5545] mb-1">3. 敏感信息先打码</div>
                  <p className="text-[#4A443B]">真实姓名、账号、身份证与未公开金额替换成代号后再发给 AI。</p>
                </div>
              </div>
            </section>

            <div className="inline-flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#1E1B18]/6" role="tablist" aria-label="核验与防坑模块">
              {[
                { id: 'brain', label: '为什么会胡说（温度实验）' },
                { id: 'glossary', label: '防坑、打码与术语速查' },
                { id: 'pelican', label: '3D 能力进化实测' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={verifyTab === tab.id}
                  onClick={() => setVerifyTab(tab.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
                    verifyTab === tab.id ? 'bg-[#FDFBF7] text-[#1E1B18] font-semibold shadow-sm' : 'text-[#625A50] hover:text-[#1E1B18]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <Suspense fallback={<PageLoading />}>
              {verifyTab === 'brain' && <Chapter1Brain {...chapterProps('ch1')} />}
              {verifyTab === 'glossary' && <Chapter6Glossary {...chapterProps('ch6')} />}
              {verifyTab === 'pelican' && <Chapter2Breakthroughs {...chapterProps('ch2')} />}
            </Suspense>
          </div>
        )}

        {activeId === 'build' && (
          <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8">
            <PageUpgradeMotion />
            <Suspense fallback={<PageLoading />}><Chapter5Maker {...chapterProps('ch5')} /></Suspense>
          </div>
        )}
      </main>
    </div>
  )
}

export default App
