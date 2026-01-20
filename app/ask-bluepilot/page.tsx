'use client'

import { useState, useEffect, useRef } from 'react'

import Layout from '@/components/Layout'
import useTypewriter from '@/hooks/useTypewriter'

type Message = {
  role: 'user' | 'assistant'
  content: string
  isTyping?: boolean
}

function AssistantMessage({ content }: { content: string }) {
  const typedContent = useTypewriter(content, 15)
  return <div className="text-sm whitespace-pre-wrap">{typedContent}</div>
}

export default function AskBluePilotPage() {
  const [inputValue, setInputValue] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isLoading])

  const prompts = [
    'Which parts show the highest stockout risk over the next 30 days, and what are the recommended reorder quantities by region?',
    'Summarize demand forecast changes for high-turn consumables and the expected impact on service levels.',
    'Which maintenance kits are trending below recommended stock levels, and what replenishment actions should be prioritized?',
    'Highlight regional inventory overages versus planned utilization and suggest rebalancing actions.',
    'What inventory adjustments will reduce emergency freight risk while maintaining FTFR targets?',
  ]

  const generateResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase()
    
    if (lowerMessage.includes('stockout risk') || lowerMessage.includes('reorder')) {
      return `Based on current inventory analysis, the following parts show the highest stockout risk over the next 30 days:

**High Priority Items:**
- **58D2H0E** (Lexmark Black High Yield Corporate Toner Cartridge): Current stock 18 units, recommended reorder 28 units for EMEA North
- **40X8431** (Lexmark ADF Maintenance Kit): Current stock 9 units, recommended reorder 14 units
- **55B200E** (Lexmark Toner Cartridge, Black, 3000 pages): Current stock 12 units, recommended reorder 20 units

**Regional Recommendations:**
- **EMEA North**: Focus on high-yield toner cartridges (58D2H0E, 55B200E) due to seasonal demand increase
- **EMEA South**: Prioritize maintenance kits (40X8431) as service call volume is elevated

**Action Items:**
1. Place orders for 58D2H0E and 55B200E within 48 hours to meet demand
2. Expedite 40X8431 shipment to prevent service disruptions
3. Monitor daily consumption rates and adjust safety stock levels accordingly`
    }
    
    if (lowerMessage.includes('demand forecast') || lowerMessage.includes('consumables')) {
      return `**Demand Forecast Summary for High-Turn Consumables:**

**Key Changes:**
- Overall demand is trending **+8% higher** than previous quarter
- EMEA North showing strongest growth (+12%) driven by seasonal patterns
- Color toners (Cyan, Magenta) experiencing +15% lift

**Impact on Service Levels:**
- **FTFR (First Time Fix Rate)**: Currently at 94.2%, expected to maintain above 92% with recommended orders
- **Stock-Out Risk**: Reduced from 5.2% to 3.3% with proactive replenishment
- **Emergency Freight**: Projected to decrease by 40% with optimized inventory levels

**Recommended Actions:**
1. Increase safety stock for 58D2H0E by 20% for Q1
2. Accelerate reorder cadence for color toners (76C00C0, 78C20M0)
3. Review and adjust MOQ thresholds for high-velocity items

**Expected Cost Impact:**
- Inventory carrying cost: +€120K
- Emergency freight savings: -€180K
- **Net benefit: €60K reduction**`
    }
    
    if (lowerMessage.includes('maintenance kits') || (lowerMessage.includes('replenishment') && !lowerMessage.includes('technician'))) {
      return `**Maintenance Kits Below Recommended Stock Levels:**

**Critical Kits Requiring Immediate Action:**
1. **40X8431 - ADF Maintenance Kit**
   - Current: 9 units | Recommended: 14 units
   - Issue: Consistent paper-feed errors across fleet
   - Priority: **High** - Replenish within 48 hours

2. **41X0918 - Roller pick, 2pcs**
   - Current: 7 units | Recommended: 12 units
   - Issue: Elevated replacement rate
   - Priority: **Medium** - Replenish within 1 week

3. **40X5152 - Pick Roll Pick Arm**
   - Current: 5 units | Recommended: 15 units
   - Issue: Critical component, low stock
   - Priority: **High** - Expedite order

**Replenishment Strategy:**
- **Immediate (0-48h)**: 40X8431, 40X5152
- **Short-term (1 week)**: 41X0918, 41X2511
- **Standard cycle**: All other kits within normal lead time

**Cost Optimization:**
- Combine orders where possible to reduce shipping costs
- Leverage bulk pricing for items with MOQ > 10 units`
    }
    
    if (lowerMessage.includes('overages') || (lowerMessage.includes('rebalancing') && !lowerMessage.includes('technician'))) {
      return `**Regional Inventory Overages Analysis:**

**Identified Overages:**
- **Region: EMEA North**
  - Location A: 15% over planned utilization (primarily toner cartridges)
  - Location B: 22% over planned utilization (maintenance kits)
  
- **Region: EMEA South**
  - Location C: 8% over planned utilization (mixed consumables)

**Root Causes:**
1. Inaccurate demand forecasting for specific service routes
2. Over-ordering to avoid stockouts
3. Lack of real-time visibility into regional inventory levels

**Rebalancing Recommendations:**
1. **Redistribute excess inventory:**
   - Move 50 units of 58D2H0E from Location A to Location D (currently at 60% utilization)
   - Transfer 30 units of 40X8431 from Location B to Location E

2. **Adjust allocation algorithms:**
   - Update service route demand models
   - Implement dynamic allocation based on recent usage patterns

3. **Implement monitoring:**
   - Weekly review of regional inventory levels
   - Automated alerts when utilization exceeds 110% of planned

**Expected Impact:**
- Reduce excess inventory by ~€45K
- Improve overall inventory turnover by 12%`
    }
    
    if (lowerMessage.includes('emergency freight') || lowerMessage.includes('ftfr')) {
      return `**Inventory Adjustments to Reduce Emergency Freight Risk:**

**Current Situation:**
- Emergency freight incidents: 12 in last quarter
- Average cost per incident: €2,400
- FTFR target: 94% (currently at 94.2%)

**Recommended Adjustments:**

1. **Increase Safety Stock for Critical Items:**
   - 58D2H0E: Increase from 18 to 25 units (+39%)
   - 40X8431: Increase from 9 to 15 units (+67%)
   - 55B200E: Increase from 12 to 18 units (+50%)

2. **Optimize Reorder Points:**
   - Set reorder triggers at 30% of max capacity (currently at 20%)
   - Implement automated reorder alerts

3. **Regional Stock Balancing:**
   - Move 20 units of 58D2H0E from EMEA South to EMEA North
   - Redistribute 15 units of 40X8431 based on service call density

**Expected Outcomes:**
- Emergency freight incidents: Reduce to 4-6 per quarter (-50%)
- Emergency freight cost: Reduce by €14,400-€19,200 per quarter
- FTFR: Maintain above 94% target
- Inventory carrying cost: Increase by €8,500 per quarter

**ROI:**
- Net savings: €5,900-€10,700 per quarter
- Payback period: Immediate

**Implementation Timeline:**
- Week 1: Adjust safety stock levels
- Week 2: Execute regional rebalancing
- Week 3: Monitor and fine-tune`
    }
    
    return `I understand you're asking about: "${userMessage}"

Based on current inventory data and demand forecasts, here are my recommendations:

**Key Insights:**
- Inventory posture remains healthy overall
- Focus areas: EMEA North consumables and high-turn items
- Opportunities for cost reduction through optimized safety stock levels

**Recommended Actions:**
1. Review current stock levels against forecasted demand
2. Adjust reorder points for items with high variability
3. Monitor service levels and adjust inventory accordingly

Would you like me to provide more specific details about any particular aspect of your inventory management?`
  }

  const handleSendMessage = async (message: string) => {
    if (!message.trim()) return

    // Add user message
    const userMessage: Message = { role: 'user', content: message }
    setMessages((prev) => [...prev, userMessage])
    setInputValue('')
    setIsLoading(true)

    // Simulate API delay
    setTimeout(() => {
      const response = generateResponse(message)
      const assistantMessage: Message = { role: 'assistant', content: response, isTyping: true }
      setMessages((prev) => [...prev, assistantMessage])
      setIsLoading(false)
    }, 800)
  }

  const handlePromptClick = (prompt: string) => {
    handleSendMessage(prompt)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleSendMessage(inputValue)
  }

  return (
    <Layout>
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] xl:grid-cols-[1.2fr_0.8fr_auto]">
        <div className="flex min-h-[70vh] flex-col">
          <h2 className="text-3xl font-semibold text-slate-600">Ask BluePilot</h2>
          <div className="mt-6 flex flex-1 flex-col">
            <div className="flex-1 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm overflow-y-auto">
              {messages.length === 0 ? (
                <p className="text-sm text-slate-500">No conversation selected.</p>
              ) : (
                <div className="space-y-6">
                  {messages.map((message, index) => (
                    <div
                      key={index}
                      className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl p-4 ${
                          message.role === 'user'
                            ? 'bg-[#00388D] text-white'
                            : 'bg-slate-100 text-slate-800'
                        }`}
                      >
                        {message.role === 'assistant' ? (
                          <AssistantMessage content={message.content} />
                        ) : (
                          <div className="text-sm whitespace-pre-wrap">{message.content}</div>
                        )}
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="bg-slate-100 rounded-2xl p-4">
                        <div className="flex gap-2">
                          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>
            <form onSubmit={handleSubmit} className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-sm font-semibold text-slate-700">What do you need to know?</p>
              <div className="mt-4 flex items-center gap-3">
                <button
                  type="button"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:bg-slate-50"
                >
                  +
                </button>
                <input
                  type="text"
                  placeholder="Enter your message"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  className="h-12 flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:bg-white focus:border-[#00388D]"
                />
                <button
                  type="button"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:bg-slate-50"
                >
                  🎤
                </button>
                <button
                  type="submit"
                  disabled={isLoading || !inputValue.trim()}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#00388D] text-white hover:bg-[#002d6b] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ➤
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <aside className="rounded-3xl bg-[#00388D] p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">Select a topic or search</span>
              <span className="rounded-full border border-white/30 px-2 py-1 text-xs">V4.1</span>
            </div>
            <div className="mt-4 flex items-center gap-2 rounded-full bg-white px-3 py-2 text-sm text-slate-500">
              <span>🔍</span>
              <span>Search...</span>
            </div>
            <div className="mt-6 space-y-4 text-sm text-white/90">
              {prompts.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => handlePromptClick(prompt)}
                  className="w-full rounded-2xl border border-white/15 bg-white/5 p-4 text-left transition-all hover:bg-white/10 hover:border-white/25 cursor-pointer"
                >
                  "{prompt}"
                </button>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </Layout>
  )
}
