import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, Bot, AlertTriangle, X, Send } from 'lucide-react'
import { usePortfolioStore } from '../../stores/portfolioStore.js'

const notifications = [
  { id: 1, text: 'RBI policy update published', time: '2m ago' },
  { id: 2, text: 'Nifty 50 crossed 22,450', time: '6m ago' },
  { id: 3, text: '3 new credibility alerts in news feed', time: '14m ago' },
  { id: 4, text: 'Portfolio risk metric refreshed', time: '22m ago' },
  { id: 5, text: 'Advisor client alert acknowledged', time: '45m ago' },
]

export default function ContextDrawer({ open, onClose, view = 'context' }) {
  const [input, setInput] = useState('')
  const { alerts, pmDrawer } = usePortfolioStore()
  const title = view === 'notifications' ? 'Notifications' : view === 'chat' ? 'AI Chat' : 'Context'

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/15 z-30 md:hidden"
            onClick={onClose}
          />
          <motion.aside
            initial={{ x: 320, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 320, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed right-0 top-0 h-screen w-80 z-40 bg-white border-l border-fs-border shadow-xl flex flex-col"
          >
            <div className="h-14 border-b border-fs-border px-4 flex items-center justify-between">
              <h3 className="display-font text-[14px] font-bold text-fs-text">{title}</h3>
              <button className="w-8 h-8 rounded-md hover:bg-fs-bg flex items-center justify-center" onClick={onClose}>
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {(view === 'notifications' || view === 'context') && (
                <section>
                  {notifications.map((n) => (
                    <div key={n.id} className="py-2.5 border-b border-[#F1F5F9] flex items-start gap-2.5">
                      <Bell size={14} className="text-fs-green mt-0.5" />
                      <p className="text-[12px] text-fs-text-2 flex-1">{n.text}</p>
                      <span className="text-[10px] text-fs-muted">{n.time}</span>
                    </div>
                  ))}
                </section>
              )}

              {(view === 'alerts' || view === 'context') && alerts?.length > 0 && (
                <section className="pt-1">
                  {alerts.slice(0, 5).map((a) => (
                    <div key={a.id} className="py-2.5 border-b border-[#F1F5F9] flex items-start gap-2.5">
                      <AlertTriangle size={14} className="text-fs-gold mt-0.5" />
                      <p className="text-[12px] text-fs-text-2 flex-1">{a.message}</p>
                      <span className="text-[10px] text-fs-muted">{a.timestamp}</span>
                    </div>
                  ))}
                </section>
              )}

              {(view === 'chat' || view === 'context') && (
                <section className="pt-1">
                  <div className="bg-fs-bg border border-fs-border rounded-xl p-3">
                    <div className="flex items-start gap-2">
                      <Bot size={14} className="text-fs-green mt-0.5" />
                      <p className="text-[12px] text-fs-text-2">
                        {pmDrawer?.open && pmDrawer?.content
                          ? pmDrawer.content
                          : 'Ask for a quick market summary, latest risks, or portfolio context.'}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 flex gap-2">
                    <input
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Type your question..."
                      className="input-field text-[12px]"
                    />
                    <button className="btn-primary px-3">
                      <Send size={14} />
                    </button>
                  </div>
                </section>
              )}
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  )
}
