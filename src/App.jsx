import { lazy, Suspense, useEffect, useState } from 'react'
import { Check, ChevronDown, Copy, LockKeyhole, Menu, Search, X } from 'lucide-react'
import { HomeView } from './chapters/HomeView'
import GlossaryPage from './chapters/GlossaryPage'
import { PageUpgradeMotion } from './components/PageUpgradeMotion'
import { StepLayout } from './components/StepLayout'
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

const ROUTES = [
  'home', 'step1', 'step2', 'step3', 'step4', 'ask', 'verify', 'build',
  'ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'cases', 'glossary',
]
const LEGACY_ROUTE_MAP = {
  ch3: 'step1',
  ask: 'step2',
  ch4: 'step2',
  cases: 'step2',
  verify: 'step3',
  ch1: 'step3',
  ch2: 'step3',
  ch6: 'step3',
  build: 'step4',
  ch5: 'step4',
}

const STEP_NAV = [
  { id: 'step1', label: '1. 选对工具' },
  { id: 'step2', label: '2. 把话说清楚' },
  { id: 'step3', label: '3. 用得稳不翻车' },
  { id: 'step4', label: '4. 做页面和工具' },
]

const PAGE_TITLES = {
  home: 'AI 实战办公桌',
  step1: '第一步：选对工具 · AI 实战办公桌',
  step2: '第二步：把要求说清楚 · AI 实战办公桌',
  step3: '第三步：用得稳不翻车 · AI 实战办公桌',
  step4: '第四步：做页面和小工具 · AI 实战办公桌',
  glossary: 'AI 专业词搜索库 · AI 实战办公桌',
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
  const [showTemplates, setShowTemplates] = useState(false)
  const [showDeepDive, setShowDeepDive] = useState(false)
  const [freeBrowse, setFreeBrowse] = useState(() => {
    try {
      return window.localStorage.getItem('ai_desk_free_browse') === 'true'
    } catch {
      return false
    }
  })
  const [scrolled, setScrolled] = useState(() => window.scrollY > 12)
  const [routeNotice, setRouteNotice] = useState('')
  const { completedChapters, completedAt, nickname } = progressState

  useEffect(() => {
    saveState(progressState)
  }, [progressState])

  useEffect(() => {
    document.title = PAGE_TITLES[activeId] || 'AI 实战办公桌'
    window.scrollTo(0, 0)
  }, [activeId])

  useEffect(() => {
    const updateScrollState = () => setScrolled(window.scrollY > 12)
    updateScrollState()
    window.addEventListener('scroll', updateScrollState, { passive: true })
    return () => window.removeEventListener('scroll', updateScrollState)
  }, [])

  useEffect(() => {
    try {
      window.localStorage.setItem('ai_desk_free_browse', String(freeBrowse))
    } catch {
      // Storage may be unavailable; route state still works for this session.
    }
  }, [freeBrowse])

  useEffect(() => {
    if (!mobileMenuOpen) return undefined
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setMobileMenuOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [mobileMenuOpen])

  const isStepUnlocked = (id) => {
    if (freeBrowse || id === 'step1') return true
    if (id === 'step2') return completedChapters.includes('ch3')
    if (id === 'step3') return completedChapters.includes('ch4')
    if (id === 'step4') return completedChapters.includes('ch6')
    return true
  }

  const highestUnlockedStep = () => {
    if (isStepUnlocked('step4')) return 'step4'
    if (isStepUnlocked('step3')) return 'step3'
    if (isStepUnlocked('step2')) return 'step2'
    return 'step1'
  }

  const handleNavigate = (id, prompt) => {
    const resolved = LEGACY_ROUTE_MAP[id] || id
    if (STEP_NAV.some((step) => step.id === resolved) && !isStepUnlocked(resolved)) {
      setRouteNotice('这一步还未解锁，先完成当前已开放的学习站点，或开启自由浏览。')
      navigate(highestUnlockedStep())
      setMobileMenuOpen(false)
      return
    }
    setRouteNotice('')
    if (prompt) setSelectedPrompt(prompt)
    navigate(resolved)
    setMobileMenuOpen(false)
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

  const completeStep = (stepNumber) => {
    const chapterId = { 1: 'ch3', 2: 'ch4', 3: 'ch6', 4: 'ch5' }[stepNumber]
    if (chapterId) handleComplete(chapterId)
  }

  const toggleFreeBrowse = () => setFreeBrowse((value) => !value)

  const copySelectedPrompt = async () => {
    if (await copyText(selectedPrompt)) {
      setPromptCopied(true)
      window.setTimeout(() => setPromptCopied(false), 1600)
    }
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
      <header className={`sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md ${scrolled ? 'border-b border-[#181512]/10' : 'border-b border-transparent'}`}>
        <div className="mx-auto flex h-[70px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="flex shrink-0 items-center gap-3 text-left text-lg font-extrabold tracking-tight cursor-pointer"
            aria-label="回到 AI 实战办公桌首页"
          >
            <span className="w-2.5 h-2.5 rounded-[2px] bg-[#2C5545]" aria-hidden="true" />
            <span>AI 实战办公桌</span>
          </button>

          <nav className="hidden items-center gap-6 lg:flex" aria-label="循序渐进四步导航">
            {STEP_NAV.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                aria-current={activeId === item.id ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm cursor-pointer transition-colors ${
                  activeId === item.id
                    ? 'font-semibold bg-[#1F5C45] text-[#FAF7F2]'
                    : isStepUnlocked(item.id)
                      ? 'font-medium text-[#5D564E] hover:bg-[#EDE7DE] hover:text-[#181512]'
                      : 'font-medium text-[#8E877F] hover:bg-[#EDE7DE]'
                }`}
              >
                {!isStepUnlocked(item.id) && <LockKeyhole size={14} aria-hidden="true" />}
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleNavigate('glossary')}
              aria-current={activeId === 'glossary' ? 'page' : undefined}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm cursor-pointer transition-colors ${
                activeId === 'glossary'
                  ? 'font-semibold bg-[#1F5C45] text-[#FAF7F2]'
                  : 'font-medium text-[#5D564E] hover:bg-[#EDE7DE] hover:text-[#181512]'
              }`}
            >
              <Search className={`h-4 w-4 ${activeId === 'glossary' ? 'text-[#FAF7F2]' : 'text-[#1F5C45]'}`} aria-hidden="true" />
              <span>术语搜索</span>
            </button>

            <button
              type="button"
              className="inline-flex items-center justify-center p-2 lg:hidden cursor-pointer"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label={mobileMenuOpen ? '关闭导航菜单' : '打开导航菜单'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            className="absolute inset-x-0 top-[70px] z-50 flex flex-col gap-1 border-b border-[#181512]/10 bg-[#FAF7F2] px-5 pb-4 lg:hidden"
            aria-label="移动端步骤导航"
          >
            {STEP_NAV.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-3 text-left text-base cursor-pointer transition-colors ${activeId === item.id ? 'font-semibold bg-[#1F5C45] text-[#FAF7F2]' : 'font-medium text-[#5D564E] hover:bg-[#EDE7DE] hover:text-[#181512]'}`}
              >
                {!isStepUnlocked(item.id) && <LockKeyhole size={16} aria-hidden="true" />}
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNavigate('glossary')}
              aria-current={activeId === 'glossary' ? 'page' : undefined}
              className={`rounded-lg px-3 py-3 text-left text-[15px] cursor-pointer transition-colors ${activeId === 'glossary' ? 'font-semibold bg-[#2C5545] text-[#F7F4EC]' : 'font-medium text-[#5E574D] hover:bg-[#EAE3D5]/80 hover:text-[#1E1B18]'}`}
            >
              术语搜索
            </button>
          </nav>
        )}
      </header>

      {routeNotice && <p className="fixed right-5 top-[82px] z-50 max-w-sm rounded-lg bg-[#C84B28] px-4 py-3 text-sm text-white shadow-lg" role="status">{routeNotice}</p>}
      <main id="main-content" className="min-h-[calc(100vh-70px)]" tabIndex={-1}>
        {activeId === 'home' && <HomeView onNavigate={handleNavigate} completedSteps={completedChapters} freeBrowse={freeBrowse} onToggleFreeBrowse={toggleFreeBrowse} />}
        {activeId === 'glossary' && <GlossaryPage onBack={() => handleNavigate('home')} />}

        {activeId === 'step1' && (
          <StepLayout
            stepNumber={1}
            title="先选对工具，3 分钟用起来"
            goal="不用先啃技术原理。按你手头的日常工作一秒挑出最顺手的 AI 工具，并免费零成本开始第一次对话。"
            next={{ id: 'step2', label: '把要求说清楚' }}
            onNavigate={handleNavigate}
            onCompleteStep={() => completeStep(1)}
            onOpenGlossary={() => handleNavigate('glossary')}
          >
            <Suspense fallback={<PageLoading />}>
              <Chapter3Heroes {...chapterProps('ch3')} />
            </Suspense>
          </StepLayout>
        )}

        {activeId === 'step2' && (
          <StepLayout
            stepNumber={2}
            title="把要求说清楚，回答立刻变专业"
            goal="学会用「角色 + 任务 + 背景 + 格式」把大白话改写成高质量提问，并体验把自己的文档喂给 AI（开卷答题）。"
            prev={{ id: 'step1', label: '选对工具' }}
            next={{ id: 'step3', label: '用得稳、不翻车' }}
            onNavigate={handleNavigate}
            onCompleteStep={() => completeStep(2)}
            onOpenGlossary={() => handleNavigate('glossary')}
          >
            {selectedPrompt && (
              <aside
                className="flex flex-col gap-3 rounded-xl bg-[#FDFBF7] border border-[#1E1B18]/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between shadow-sm"
                aria-label="从办公桌带来的提问示例"
              >
                <div className="min-w-0">
                  <p className="mb-1 text-xs font-semibold text-[#2C5545]">刚从办公桌带过来的提问示例</p>
                  <p className="whitespace-pre-line text-sm leading-6 text-[#1E1B18]">{selectedPrompt}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={copySelectedPrompt}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2C5545] text-[#F7F4EC] text-xs font-semibold cursor-pointer"
                  >
                    {promptCopied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                    {promptCopied ? '已复制' : '一键复制'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPrompt('')
                      setPromptCopied(false)
                    }}
                    className="text-xs text-[#625A50] hover:text-[#1E1B18] cursor-pointer"
                    aria-label="关闭提问示例"
                  >
                    关闭
                  </button>
                </div>
              </aside>
            )}

            <Suspense fallback={<PageLoading />}>
              <Chapter4Prompt {...chapterProps('ch4')} />
            </Suspense>

            <section className="rounded-xl bg-[#FDFBF7] border border-[#E3DCD0] overflow-hidden">
              <button
                type="button"
                onClick={() => setShowTemplates((v) => !v)}
                aria-expanded={showTemplates}
                className="w-full px-5 py-4 flex items-center justify-between text-left cursor-pointer hover:bg-[#F7F3EB] transition-colors"
              >
                <div>
                  <h2 className="text-base font-bold text-[#1E1B18]">按需查阅：25 个现成工作与生活提问模板</h2>
                  <p className="text-xs sm:text-sm text-[#625A50] mt-0.5">周报、合同、表格、汇报、邮件等高频场景，搜到即复制</p>
                </div>
                <ChevronDown
                  className={`w-5 h-5 text-[#625A50] transition-transform ${showTemplates ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
              {showTemplates && (
                <div className="px-5 pb-6 pt-2 border-t border-[#E5DDD0]">
                  <Suspense fallback={<PageLoading />}>
                    <UseCaseLibrary />
                  </Suspense>
                </div>
              )}
            </section>
          </StepLayout>
        )}

        {activeId === 'step3' && (
          <StepLayout
            stepNumber={3}
            title="用得稳、不翻车：核查与安全底线"
            goal="知道 AI 为什么有时会一本正经胡说，掌握 3 步核查排错法，并在发送前保护好敏感工作数据。"
            prev={{ id: 'step2', label: '把要求说清楚' }}
            next={{ id: 'step4', label: '做页面和小工具' }}
            onNavigate={handleNavigate}
            onCompleteStep={() => completeStep(3)}
            onOpenGlossary={() => handleNavigate('glossary')}
          >
            <section className="rounded-xl bg-[#FDFBF7] border border-[#1E1B18]/10 p-5 sm:p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-[#1E1B18]">遇到 AI 算错数、编造规定或答非所问时，照做这 3 步</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                <div className="p-4 rounded-lg bg-[#F4EFE6]">
                  <div className="font-semibold text-[#2C5545] mb-1">1. 要过程与出处</div>
                  <p className="text-[#4A443B]">追问“请列出计算步骤和依据的原文段落”，编造的内容立刻现原形。</p>
                </div>
                <div className="p-4 rounded-lg bg-[#F4EFE6]">
                  <div className="font-semibold text-[#2C5545] mb-1">2. 关键数字回原件</div>
                  <p className="text-[#4A443B]">金额、汇总数与比率用表格公式或原始单据复核，不直接照抄。</p>
                </div>
                <div className="p-4 rounded-lg bg-[#F4EFE6]">
                  <div className="font-semibold text-[#2C5545] mb-1">3. 敏感信息先打码</div>
                  <p className="text-[#4A443B]">真实姓名、账号、身份证与未公开金额替换成代号后再发给 AI。</p>
                </div>
              </div>
            </section>

            <Suspense fallback={<PageLoading />}>
              <Chapter6Glossary {...chapterProps('ch6')} />
            </Suspense>

            <section className="rounded-xl bg-[#FDFBF7] border border-[#E3DCD0] overflow-hidden">
              <button
                type="button"
                onClick={() => setShowDeepDive((v) => !v)}
                aria-expanded={showDeepDive}
                className="w-full px-5 py-4 flex items-center justify-between text-left cursor-pointer hover:bg-[#F7F3EB] transition-colors"
              >
                <div>
                  <h2 className="text-base font-bold text-[#1E1B18]">想深入原理？展开「为什么会胡说」实验与 3D 进化实测</h2>
                  <p className="text-xs sm:text-sm text-[#625A50] mt-0.5">动手调温度滑块、看 Token 切词，以及纯代码 3D 鹈鹕能力边界演示</p>
                </div>
                <ChevronDown
                  className={`w-5 h-5 text-[#625A50] transition-transform ${showDeepDive ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
              {showDeepDive && (
                <div className="px-5 pb-6 pt-4 border-t border-[#E5DDD0] space-y-10">
                  <Suspense fallback={<PageLoading />}>
                    <Chapter1Brain {...chapterProps('ch1')} />
                  </Suspense>
                  <Suspense fallback={<PageLoading />}>
                    <Chapter2Breakthroughs {...chapterProps('ch2')} />
                  </Suspense>
                </div>
              )}
            </section>
          </StepLayout>
        )}

        {activeId === 'step4' && (
          <StepLayout
            stepNumber={4}
            title="把成果带走：做高级感页面与小工具"
            goal="不用写代码，学会指挥 AI 把普通表格做成高定汇报页，并亲手定制、下载一个双击就能用的个人看板工具。"
            prev={{ id: 'step3', label: '用得稳、不翻车' }}
            onNavigate={handleNavigate}
            onCompleteStep={() => completeStep(4)}
            onOpenGlossary={() => handleNavigate('glossary')}
          >
            <PageUpgradeMotion />
            <Suspense fallback={<PageLoading />}>
              <Chapter5Maker {...chapterProps('ch5')} />
            </Suspense>
          </StepLayout>
        )}
      </main>

    </div>
  )
}

export default App
