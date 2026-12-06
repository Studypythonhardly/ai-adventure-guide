import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react'

export function StepLayout({
  stepNumber,
  totalSteps = 4,
  title,
  goal,
  prev,
  next,
  onNavigate,
  onCompleteStep = () => {},
  onOpenGlossary,
  children,
}) {
  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 space-y-8">
      <header className="pb-6 border-b border-[#1E1B18]/10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="text-xs font-semibold text-[#2C5545] tracking-wide">
            第 {stepNumber} / {totalSteps} 步
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1E1B18]">{title}</h1>
          <p className="text-sm sm:text-base text-[#5E574D] leading-relaxed max-w-2xl">{goal}</p>
        </div>

        <button
          type="button"
          onClick={onOpenGlossary}
          className="self-start sm:self-auto px-3.5 py-2 rounded-lg bg-[#FDFBF7] hover:bg-[#F4EFE6] border border-[#DDD5C7] text-xs sm:text-sm font-medium text-[#1E1B18] inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
        >
          <BookOpen className="w-4 h-4 text-[#2C5545]" aria-hidden="true" />
          <span>看不懂专业词？点此搜索</span>
        </button>
      </header>

      <div className="space-y-8">{children}</div>

      <nav
        aria-label="学习步骤导航"
        className="pt-8 mt-10 border-t border-[#1E1B18]/10 flex flex-wrap items-center justify-between gap-3"
      >
        {prev ? (
          <button
            type="button"
            onClick={() => onNavigate(prev.id)}
            className="px-4 py-2.5 rounded-lg bg-[#FDFBF7] hover:bg-[#F4EFE6] border border-[#DDD5C7] text-sm font-medium text-[#1E1B18] inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>上一步：{prev.label}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="px-4 py-2.5 rounded-lg bg-[#FDFBF7] hover:bg-[#F4EFE6] border border-[#DDD5C7] text-sm font-medium text-[#1E1B18] inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>回到物理办公桌</span>
          </button>
        )}

        {next ? (
          <button
            type="button"
            onClick={() => {
              onCompleteStep()
              onNavigate(next.id)
            }}
            className="px-5 py-2.5 rounded-lg bg-[#2C5545] hover:bg-[#224336] text-[#F7F4EC] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <span>下一步：{next.label}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              onCompleteStep()
              onNavigate('home')
            }}
            className="px-5 py-2.5 rounded-lg bg-[#1F5C45] hover:bg-[#174734] text-[#FAF7F2] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <span>学完了，回到办公桌自由体验</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </nav>
    </div>
  )
}

export default StepLayout
