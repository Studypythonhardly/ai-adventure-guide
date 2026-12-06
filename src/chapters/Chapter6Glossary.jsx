import { useState } from 'react'
import { GLOSSARY_TERMS, SAFETY_RULES, GRADUATION_QUIZ, CONTENT_UPDATED_AT } from '../data/courseData'
import { celebrate } from '../lib/browser'
import { ShieldAlert, GraduationCap, Award, CheckCircle2, XCircle, Printer } from 'lucide-react'

function formatCertDate(isoStr) {
  const d = isoStr ? new Date(isoStr) : new Date()
  if (Number.isNaN(d.getTime())) return CONTENT_UPDATED_AT
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function Chapter6Glossary({ isCompleted, onComplete, nickname = '', setNickname, graduatedAt }) {
  const [activeTab, setActiveTab] = useState('safety') // 'safety' | 'grad'

  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [redactedFields, setRedactedFields] = useState([])

  const sensitiveExcerpt = [
    { id: 'name', label: '张晓梅', masked: '[姓名已打码]' },
    { id: 'id', label: '110101199001011234', masked: '[身份证号已打码]' },
    { id: 'phone', label: '13800138000', masked: '[手机号已打码]' },
    { id: 'amount', label: '公司机密金额 1,280,000 元', masked: '[公司机密金额已打码]' },
  ]

  const toggleRedaction = (id) => {
    setRedactedFields((current) => (current.includes(id) ? current : [...current, id]))
  }

  const correctCount = GRADUATION_QUIZ.reduce(
    (acc, q) => (answers[q.id] === q.correct ? acc + 1 : acc),
    0
  )
  const allAnswered = Object.keys(answers).length === GRADUATION_QUIZ.length
  const passed = submitted && correctCount >= 4

  const handleSubmitQuiz = () => {
    setSubmitted(true)
    if (correctCount >= 4) {
      if (!isCompleted) onComplete('ch6')
      celebrate({ particleCount: 120, spread: 90, origin: { y: 0.6 } })
    }
  }

  return (
    <div className="space-y-6 animate-pop">
      {/* Header omitted: StepLayout provides the unified Step 3 title */}

      {/* 2-Tab Switcher */}
      <div
        className="p-1 rounded-xl bg-[#FDFBF7] border border-[#E3DCD0] grid grid-cols-2 gap-1 no-print"
        role="tablist"
        aria-label="核查与自测切换"
      >
        {[
          { id: 'safety', label: `防坑与打码演练 (${SAFETY_RULES.length})` },
          { id: 'grad', label: isCompleted ? '结业证书 ✓' : '5 题自测与领证' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`py-2 px-3 rounded-lg text-xs sm:text-sm font-medium cursor-pointer transition-colors ${
              activeTab === tab.id
                ? 'bg-[#2C5545] text-[#F7F4EC]'
                : 'bg-transparent text-[#625A50] hover:bg-[#F4EFE6] hover:text-[#1E1B18]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Safety Rules */}
      {activeTab === 'safety' && (
        <section className="space-y-4 no-print animate-pop">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="text-xl font-black text-[#1E1B2E] flex items-center gap-2">
              <ShieldAlert className="w-6 h-6 text-[#FF6B57]" aria-hidden="true" /> 用 AI 必背 {SAFETY_RULES.length} 条防坑与合规法则
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab('grad')}
              className="btn-playful px-4 py-2 rounded-xl bg-[#5B4BFF] text-white text-xs font-black cursor-pointer"
            >
              去毕业挑战 →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {SAFETY_RULES.map((rule) => (
              <div key={rule.title} className="card-playful p-5 space-y-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-xl border-2 border-[#1E1B2E]"
                    style={{ backgroundColor: `${rule.color}20` }}
                    aria-hidden="true"
                  >
                    {rule.emoji}
                  </span>
                  <h3 className="font-black text-base text-[#1E1B2E]">{rule.title}</h3>
                </div>
                <p className="text-sm text-[#45405C] leading-relaxed">{rule.eli5}</p>
              </div>
            ))}
          </div>
          <div className="card-playful p-5 space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-[#1A1A24]">隐私打码小演练</h3>
              <p className="mt-1 text-sm text-[#525066] leading-relaxed">点击下面的敏感内容，把它们改成安全占位符。四处都处理完，再发给 AI。</p>
            </div>
            <div className="rounded-xl border border-[#1A1A24]/10 bg-[#F4F1EA] p-4 text-sm leading-loose text-[#525066]">
              <p>体检与合同节选：员工 <button type="button" onClick={() => toggleRedaction('name')} className="font-semibold text-[#4338CA] underline underline-offset-2">{redactedFields.includes('name') ? '[姓名已打码]' : '张晓梅'}</button>，身份证号 <button type="button" onClick={() => toggleRedaction('id')} className="font-semibold text-[#4338CA] underline underline-offset-2">{redactedFields.includes('id') ? '[身份证号已打码]' : '110101199001011234'}</button>，联系电话 <button type="button" onClick={() => toggleRedaction('phone')} className="font-semibold text-[#4338CA] underline underline-offset-2">{redactedFields.includes('phone') ? '[手机号已打码]' : '13800138000'}</button>。本项目涉及 <button type="button" onClick={() => toggleRedaction('amount')} className="font-semibold text-[#4338CA] underline underline-offset-2">{redactedFields.includes('amount') ? '[公司机密金额已打码]' : '公司机密金额 1,280,000 元'}</button>。</p>
            </div>
            <div aria-live="polite" className={`rounded-xl border px-4 py-3 text-sm font-semibold ${redactedFields.length === sensitiveExcerpt.length ? 'border-[#059669]/30 bg-[#ECFDF5] text-[#047857]' : 'border-[#D97706]/20 bg-[#FFFBEB] text-[#92400E]'}`}>
              {redactedFields.length === sensitiveExcerpt.length ? '安全！现在可以放心发给 AI 了' : `已处理 ${redactedFields.length}/${sensitiveExcerpt.length} 处敏感信息`}
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: Graduation Challenge & Certificate */}
      {activeTab === 'grad' && (
        <section className="card-playful p-5 sm:p-8 bg-gradient-to-br from-[#EEF0FF] via-[#FFFFFF] to-[#FEF6E4] space-y-6 print-section animate-pop">
          <div className="no-print">
            <h2 className="text-xl sm:text-2xl font-black text-[#1E1B2E] flex items-center gap-2">
              <GraduationCap className="w-6 h-6 text-[#5B4BFF]" aria-hidden="true" />
              终极毕业挑战（答对 4/{GRADUATION_QUIZ.length} 题解锁证书）
            </h2>
          </div>

          <div className="space-y-4 no-print">
            {GRADUATION_QUIZ.map((q, idx) => {
              const chosen = answers[q.id]
              return (
                <div key={q.id} className="p-4 sm:p-5 rounded-2xl bg-white border-2 border-[#1E1B2E]/15 space-y-3">
                  <div className="font-black text-sm sm:text-base text-[#1E1B2E]">
                    {idx + 1}. {q.question}
                  </div>
                  <div className="space-y-2" role="group" aria-label={`毕业挑战第 ${idx + 1} 题`}>
                    {q.options.map((opt, optIdx) => {
                      const isSelected = chosen === optIdx
                      const showRight = submitted && optIdx === q.correct
                      const showWrong = submitted && isSelected && optIdx !== q.correct
                      return (
                        <button
                          type="button"
                          key={opt}
                          onClick={() => {
                            if (!submitted) setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }}
                          aria-pressed={isSelected}
                          className={`w-full text-left px-4 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-bold cursor-pointer transition-colors transition-transform flex items-center justify-between gap-2 ${
                            showRight
                              ? 'bg-[#E8FBF3] border-[#10B981] text-[#065F46]'
                              : showWrong
                              ? 'bg-[#FFF0ED] border-[#FF6B57] text-[#9A3412]'
                              : isSelected
                              ? 'bg-[#EEF0FF] border-[#5B4BFF] text-[#3A2EDB]'
                              : 'bg-[#FFFBF5] border-[#1E1B2E]/15 text-[#37334D] hover:border-[#1E1B2E]'
                          }`}
                        >
                          <span>{opt}</span>
                          {showRight && <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" aria-hidden="true" />}
                          {showWrong && <XCircle className="w-4 h-4 text-[#FF6B57] shrink-0" aria-hidden="true" />}
                        </button>
                      )
                    })}
                  </div>
                  {submitted && (
                    <div className="text-xs text-[#45405C] bg-[#FFFBF5] p-2.5 rounded-lg border border-[#1E1B2E]/10">
                      💡 {q.feedback}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4 no-print">
            {!submitted ? (
              <button
                type="button"
                onClick={handleSubmitQuiz}
                disabled={!allAnswered}
                className="btn-playful px-7 py-3.5 rounded-2xl bg-[#5B4BFF] text-white font-black text-base cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                🎓 提交答卷，领取毕业证书
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false)
                  setAnswers({})
                }}
                className="btn-playful px-5 py-2.5 rounded-xl bg-white text-[#1E1B2E] font-extrabold text-sm cursor-pointer"
              >
                🔄 重新挑战
              </button>
            )}
            {submitted && (
              <span className="text-sm font-black text-[#1E1B2E]" role="status">
                成绩：{correctCount} / {GRADUATION_QUIZ.length}{' '}
                {passed ? '🎉 恭喜毕业！' : '💪 答对 4 题即可拿证书！'}
              </span>
            )}
          </div>

          {(passed || isCompleted) && (
            <div className="mt-6 space-y-4 animate-pop">
              <div className="flex flex-wrap items-center gap-3 no-print">
                <label htmlFor="cert-nickname" className="text-xs font-black text-[#1E1B2E]">
                  ✍️ 证书署名：
                </label>
                <input
                  id="cert-nickname"
                  value={nickname}
                  maxLength={24}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="输入你的名字"
                  className="px-3.5 py-2 rounded-xl border-2 border-[#1E1B2E] bg-white text-sm font-black focus:outline-none focus:ring-2 focus:ring-[#5B4BFF]"
                />
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn-playful px-4 py-2 rounded-xl bg-[#10B981] text-white font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" aria-hidden="true" /> 打印 / 存 PDF
                </button>
              </div>

              <div className="print-certificate p-7 sm:p-10 rounded-3xl bg-white border-4 border-[#1E1B2E] shadow-[8px_8px_0_#5B4BFF] text-center space-y-4 relative overflow-hidden">
                <div className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-[#FEF6E4] border-2 border-[#1E1B2E] text-xs font-black text-[#92400E]">
                  <Award className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" /> HONORARY CERTIFICATE
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-[#1E1B2E]">
                  🏆 AI 奇妙漫游指南 · 荣誉毕业证书
                </h3>
                <p className="text-sm sm:text-base text-[#45405C]">兹证明</p>
                <div className="text-3xl sm:text-4xl font-black text-[#5B4BFF] underline decoration-wavy decoration-[#FF6B57] underline-offset-8">
                  {nickname.trim() || '勇敢的 AI 探险家'}
                </div>
                <p className="text-sm sm:text-base text-[#37334D] max-w-xl mx-auto leading-relaxed pt-2">
                  已完成《AI 奇妙漫游指南》核心互动课程：掌握了大语言模型原理、前沿案例与工具选型、R-T-C-F 提示词与 AI Skill、零代码网页制作，以及 {GLOSSARY_TERMS.length} 个核心术语与安全防坑法则！
                </p>
                <div className="pt-4 flex flex-wrap items-center justify-center gap-6 text-xs font-extrabold text-[#595470]">
                  <span>🏅 称号：AI 未来领航员</span>
                  <span>📅 日期：{formatCertDate(graduatedAt)}</span>
                  <span>✨ AI 奇妙漫游学院</span>
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  )
}

export default Chapter6Glossary
