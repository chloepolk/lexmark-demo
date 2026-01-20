'use client'

import { useState, useRef, useEffect } from 'react'

import Layout from '@/components/Layout'
import SkuReferenceBox from '@/components/SkuReferenceBox'
import useTypewriter from '@/hooks/useTypewriter'

function AssistantMessage({ content }: { content: string }) {
  const typedContent = useTypewriter(content, 15)
  return <div className="text-xs whitespace-pre-wrap">{typedContent}</div>
}

export default function ProactiveInventoryPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeTool, setActiveTool] = useState<'Forecast' | 'Ask BluePilot' | 'Activity'>('Forecast')
  const [overrideItem, setOverrideItem] = useState<{
    name: string
    location: string
    onHand: number
    moq: number
    recommended: number
    rowIndex?: number
  } | null>(null)
  const [overrideFormData, setOverrideFormData] = useState<{
    estimatedInventory: number
    orderQuantity: number
  } | null>(null)
  const [acceptedItem, setAcceptedItem] = useState<string | null>(null)
  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set())
  const [onHandValues, setOnHandValues] = useState<{ [key: number]: number }>({
    0: 18,
    1: 4,
    2: 22,
    3: 15,
  })
  const selectAllCheckboxRef = useRef<HTMLInputElement>(null)
  const [bulkOrderOpen, setBulkOrderOpen] = useState(false)
  const [bulkOrderItems, setBulkOrderItems] = useState<Array<{
    itemName: string
    sku: string
    moq: number
    quantity: number
    location: string
    status: 'red' | 'yellow'
    reason: string
  }>>([])
  const [bulkOrderQuantities, setBulkOrderQuantities] = useState<{ [key: string]: number }>({})
  const [selectedSkuIndex, setSelectedSkuIndex] = useState<number | null>(null)
  const [askMessages, setAskMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([])
  const [askInput, setAskInput] = useState('')
  const [isAskLoading, setIsAskLoading] = useState(false)
  const executiveSummaryText =
    'Executive Summary: Inventory posture remains healthy, with targeted cost reduction opportunities concentrated in EMEA North consumables. Recommended actions focus on right-sizing safety stock and minimizing emergency freight exposure.'
  const typedExecutiveSummary = useTypewriter(executiveSummaryText, 25)

  const skuData = [
    {
      id: '58D2H0E',
      name: 'Lexmark Black High Yield Corporate Toner Cartridge',
      actual: 18,
      forecast: 22,
      safety: 8,
      summary:
        'Demand forecast is trending higher in EMEA North. Align replenishment targets with seasonal lift.',
    },
    {
      id: '76C00K0',
      name: 'Lexmark Toner Black 18,5k',
      actual: 12,
      forecast: 15,
      safety: 6,
      summary: 'Rebalance inventory to reduce regional imbalance and avoid dead stock.',
    },
    {
      id: '41X0918',
      name: 'Lexmark Roller pick, 2pcs',
      actual: 9,
      forecast: 13,
      safety: 5,
      summary: 'Higher service call volume is lifting usage for pick assemblies.',
    },
    {
      id: '40X5152',
      name: 'Lexmark Pick Roll Pick Arm',
      actual: 7,
      forecast: 10,
      safety: 4,
      summary: 'Technician replenishment needed to sustain field readiness.',
    },
  ]

  const toggleRowSelection = (index: number) => {
    setSelectedRows((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(index)) {
        newSet.delete(index)
      } else {
        newSet.add(index)
      }
      return newSet
    })
  }

  const toggleSelectAll = () => {
    const totalRows = 4 // Number of rows in the table
    const allSelected = selectedRows.size === totalRows
    
    if (allSelected) {
      setSelectedRows(new Set())
    } else {
      setSelectedRows(new Set([0, 1, 2, 3]))
    }
  }

  const adjustOnHand = (index: number, delta: number) => {
    setOnHandValues((prev) => ({
      ...prev,
      [index]: Math.max(0, (prev[index] || 0) + delta),
    }))
  }

  useEffect(() => {
    if (selectAllCheckboxRef.current) {
      const allSelected = selectedRows.size === 4
      const someSelected = selectedRows.size > 0 && selectedRows.size < 4
      selectAllCheckboxRef.current.checked = allSelected
      selectAllCheckboxRef.current.indeterminate = someSelected
    }
  }, [selectedRows])

  const tableRows = [
    {
      itemName: 'Lexmark Roller pick, 2pcs',
      sku: '41X0918',
      moq: 12,
      recommended: 28,
      recommendedOrderQty: 28, // Matches sidebar: "Recommended order of 28 units"
      reason: 'Dead Stock Avoidance',
      status: 'red' as 'red' | 'yellow',
      location: 'Pallet / Front Action Alley',
    },
    {
      itemName: 'Lexmark ADF pick roll',
      sku: '40X8736',
      moq: 6,
      recommended: 13,
      recommendedOrderQty: 13, // Matches sidebar activity: "Emergency order placed: 13 units"
      reason: 'Emergency Freight',
      status: 'red' as 'red' | 'yellow',
      location: 'Cooler / Rail 1',
    },
    {
      itemName: 'Lexmark Toner Cartridge, Black, 3000 pages',
      sku: '55B200E',
      moq: 8,
      recommended: 30,
      recommendedOrderQty: 8, // Calculated: 30 - 22 = 8, matches MOQ
      reason: 'Safety Stock Optimization',
      status: 'yellow' as 'red' | 'yellow',
      location: 'Aisle 5 / Pasta',
    },
    {
      itemName: 'Lexmark Pick tires',
      sku: '41X0958',
      moq: 10,
      recommended: 20,
      recommendedOrderQty: 20, // Matches sidebar activity: "Planned order: 20 units scheduled"
      reason: 'Replenishment Planning',
      status: 'yellow' as 'red' | 'yellow',
      location: 'Pallet / Front Action Alley',
    },
  ]

  // SKU-specific data
  const skuDetails: { [key: string]: {
    summary: string
    relatedParts: Array<{ sku: string; name: string; reason: string }>
    activity: Array<{ type: 'stockout' | 'sale' | 'order' | 'forecast'; date: string; description: string }>
    prompts: string[]
  } } = {
    '41X0918': {
      summary: 'Dead Stock Avoidance: Current inventory levels are below optimal. Recommended order of 28 units to prevent stockout and maintain service levels.',
      relatedParts: [
        { sku: '40X8736', name: 'Lexmark ADF pick roll', reason: 'Often ordered together' },
        { sku: '40X5152', name: 'Lexmark Pick Roll Pick Arm', reason: 'Complementary part' },
      ],
      activity: [
        { type: 'stockout', date: '2025-12-15', description: 'Stockout occurred at EMEA North warehouse' },
        { type: 'order', date: '2026-01-05', description: 'Order placed: 28 units (delayed 2 days)' },
        { type: 'sale', date: '2026-01-12', description: 'Bulk sale: 15 units to regional distributor' },
        { type: 'forecast', date: '2026-01-18', description: 'Forecast updated: +12% demand increase' },
      ],
      prompts: [
        `What is the current stockout risk for 41X0918?`,
        `When should I reorder 41X0918 to avoid dead stock?`,
        `What are the recommended safety stock levels for 41X0918?`,
      ],
    },
    '40X8736': {
      summary: 'Emergency Freight: High priority item requiring immediate replenishment. Current levels insufficient to meet projected demand.',
      relatedParts: [
        { sku: '41X0918', name: 'Lexmark Roller pick, 2pcs', reason: 'Often ordered together' },
        { sku: '40X5152', name: 'Lexmark Pick Roll Pick Arm', reason: 'Common service combination' },
      ],
      activity: [
        { type: 'order', date: '2026-01-10', description: 'Emergency order placed: 13 units' },
        { type: 'stockout', date: '2025-12-20', description: 'Near stockout at Cooler / Rail 1' },
        { type: 'sale', date: '2026-01-14', description: 'Service call usage: 8 units' },
      ],
      prompts: [
        `What is the emergency freight risk for 40X8736?`,
        `How can I optimize inventory for 40X8736?`,
        `What is the demand forecast for 40X8736?`,
      ],
    },
    '55B200E': {
      summary: 'Safety Stock Optimization: Inventory levels are adequate but can be optimized. Recommended order of 8 units to maintain optimal safety stock levels.',
      relatedParts: [
        { sku: '76C00C0', name: 'Lexmark Toner Cyan 11,5k', reason: 'Color toner set' },
        { sku: '78C20M0', name: 'Lexmark Magenta Return Programme Toner Cartridge', reason: 'Color toner set' },
      ],
      activity: [
        { type: 'sale', date: '2026-01-15', description: 'Regular sale: 12 units' },
        { type: 'forecast', date: '2026-01-10', description: 'Forecast adjusted: stable demand' },
        { type: 'order', date: '2026-01-08', description: 'Standard order: 8 units received' },
      ],
      prompts: [
        `What is the optimal safety stock for 55B200E?`,
        `How does 55B200E inventory compare to forecast?`,
        `What are the reorder recommendations for 55B200E?`,
      ],
    },
    '41X0958': {
      summary: 'Replenishment Planning: Standard replenishment cycle. Current levels support normal operations with recommended order to maintain buffer.',
      relatedParts: [
        { sku: '41X0918', name: 'Lexmark Roller pick, 2pcs', reason: 'Similar component' },
        { sku: '40X8736', name: 'Lexmark ADF pick roll', reason: 'Often ordered together' },
      ],
      activity: [
        { type: 'order', date: '2026-01-12', description: 'Planned order: 20 units scheduled' },
        { type: 'sale', date: '2026-01-11', description: 'Service usage: 6 units' },
        { type: 'forecast', date: '2026-01-09', description: 'Demand forecast: stable' },
      ],
      prompts: [
        `What is the replenishment schedule for 41X0958?`,
        `How much should I order for 41X0958?`,
        `What is the current inventory status for 41X0958?`,
      ],
    },
  }

  const selectedSku = selectedSkuIndex !== null ? tableRows[selectedSkuIndex] : null
  const selectedSkuDetails = selectedSku ? skuDetails[selectedSku.sku] : null

  const handleDraftBulkOrder = () => {
    const selectedItems = Array.from(selectedRows).map((index) => {
      const row = tableRows[index]
      const quantity = row.recommendedOrderQty || 0
      return {
        itemName: row.itemName,
        sku: row.sku,
        moq: row.moq,
        quantity: quantity,
        location: row.location,
        status: row.status,
        reason: row.reason,
      }
    })

    if (selectedItems.length > 0) {
      setBulkOrderItems(selectedItems)
      const initialQuantities: { [key: string]: number } = {}
      selectedItems.forEach((item) => {
        initialQuantities[item.sku] = item.quantity
      })
      setBulkOrderQuantities(initialQuantities)
      setBulkOrderOpen(true)
    }
  }

  const adjustBulkQuantity = (sku: string, delta: number) => {
    setBulkOrderQuantities((prev) => ({
      ...prev,
      [sku]: Math.max(0, (prev[sku] || 0) + delta),
    }))
  }

  const removeFromBulkOrder = (sku: string) => {
    setBulkOrderItems((prev) => prev.filter((item) => item.sku !== sku))
    setBulkOrderQuantities((prev) => {
      const newQuantities = { ...prev }
      delete newQuantities[sku]
      return newQuantities
    })
  }

  const getMoqStatus = (quantity: number, moq: number) => {
    if (quantity >= moq) {
      return { met: true, text: 'MOQ met (request)' }
    }
    return { met: false, text: `Need ${moq - quantity} more` }
  }

  const handleSkuSelect = (index: number) => {
    setSelectedSkuIndex(index)
    setSidebarOpen(true)
    setAskMessages([])
    setAskInput('')
  }

  const generateAskResponse = (message: string, sku: string): string => {
    const lowerMessage = message.toLowerCase()
    const skuLower = sku.toLowerCase()
    
    if (lowerMessage.includes('stockout') || lowerMessage.includes('risk')) {
      return `**Stockout Risk Analysis for ${sku}:**

Current inventory levels indicate a **moderate to high** stockout risk over the next 30 days.

**Risk Factors:**
- Current on-hand quantity is below recommended levels
- Demand forecast shows increasing trend
- Lead time for replenishment: 5-7 business days

**Recommendations:**
1. Place order immediately to meet MOQ requirements
2. Consider expedited shipping if stockout risk is critical
3. Monitor daily consumption rates closely

**Expected Stockout Date:** Based on current consumption, estimated stockout in 12-18 days if no action taken.`
    }
    
    if (lowerMessage.includes('reorder') || lowerMessage.includes('order')) {
      return `**Reorder Recommendations for ${sku}:**

**Recommended Order Quantity:** Based on current on-hand levels and forecasted demand, I recommend ordering the quantity shown in the "Recommended Order Qty" column.

**Key Considerations:**
- Must meet MOQ (Minimum Order Quantity) requirements
- Account for lead time (5-7 business days)
- Consider safety stock buffer

**Action Items:**
1. Review the recommended order quantity in the table
2. Ensure order meets MOQ requirements
3. Place order within 48 hours to avoid stockout risk
4. Monitor order status and delivery timeline`
    }
    
    if (lowerMessage.includes('safety stock') || lowerMessage.includes('optimal')) {
      return `**Safety Stock Analysis for ${sku}:**

**Current Status:**
- Actual inventory: Below optimal safety stock levels
- Recommended safety stock: Based on forecast and service level targets

**Optimization Recommendations:**
1. Maintain safety stock at 30-40% of average monthly demand
2. Adjust based on demand variability and lead time
3. Consider seasonal fluctuations in demand

**Benefits of Optimal Safety Stock:**
- Reduces stockout risk by 85%
- Maintains service level targets (FTFR > 94%)
- Minimizes emergency freight costs`
    }
    
    if (lowerMessage.includes('forecast') || lowerMessage.includes('demand')) {
      return `**Demand Forecast for ${sku}:**

**Current Forecast:**
- Short-term (30 days): Trending upward based on historical patterns
- Medium-term (90 days): Stable with seasonal variations expected

**Key Insights:**
- Demand is influenced by service call volume and regional usage patterns
- Seasonal factors may impact demand in upcoming quarters
- Forecast accuracy: 85% confidence interval

**Recommendations:**
- Align inventory levels with forecasted demand
- Adjust reorder points based on forecast trends
- Monitor actual vs. forecasted consumption weekly`
    }
    
    return `I understand you're asking about ${sku}: "${message}"

Based on current inventory data for this item:

**Current Status:**
- On-hand quantity and recommended order quantity are displayed in the table
- MOQ requirements must be met for any order
- Service level targets should be maintained

**Recommended Actions:**
1. Review the recommended order quantity in the table
2. Consider current on-hand levels and forecasted demand
3. Place orders that meet MOQ requirements
4. Monitor inventory levels regularly

Would you like more specific information about stockout risk, reorder timing, or safety stock levels for this item?`
  }

  const handleAskSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!askInput.trim() || !selectedSku) return

    const userMessage = { role: 'user' as const, content: askInput }
    setAskMessages((prev) => [...prev, userMessage])
    setAskInput('')
    setIsAskLoading(true)

    setTimeout(() => {
      const response = generateAskResponse(askInput, selectedSku.sku)
      const assistantMessage = { role: 'assistant' as const, content: response }
      setAskMessages((prev) => [...prev, assistantMessage])
      setIsAskLoading(false)
    }, 800)
  }

  const handlePromptClick = (prompt: string) => {
    if (!selectedSku) return
    const userMessage = { role: 'user' as const, content: prompt }
    setAskMessages((prev) => [...prev, userMessage])
    setIsAskLoading(true)

    setTimeout(() => {
      const response = generateAskResponse(prompt, selectedSku.sku)
      const assistantMessage = { role: 'assistant' as const, content: response }
      setAskMessages((prev) => [...prev, assistantMessage])
      setIsAskLoading(false)
    }, 800)
  }

  return (
    <Layout>
      <div className="grid gap-6 xl:grid-cols-[1fr_auto]">
        <div className="space-y-6">
        <section className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <select
              className="rounded-lg border border-slate-200 bg-white px-3 py-2"
              defaultValue="EMEA North"
            >
              <option value="EMEA North">EMEA North</option>
              <option value="EMEA South">EMEA South</option>
            </select>
            <select
              className="rounded-lg border border-slate-200 bg-white px-3 py-2"
              defaultValue="Year to Date"
            >
              <option value="Year to Date">Year to Date</option>
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
              <option value="Quarterly">Quarterly</option>
              <option value="Custom">Custom</option>
            </select>
            <input
              type="date"
              defaultValue="2026-01-01"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2"
            />
            <span className="text-slate-400">-</span>
            <input
              type="date"
              defaultValue="2026-01-19"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2"
            />
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-slate-800">Proactive Inventory</h2>
          <div className="mt-4 rounded-2xl bg-slate-50 p-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <p className="text-xs font-semibold uppercase text-slate-400">Executive Summary</p>
              <p className="mt-3 text-sm text-slate-600">{typedExecutiveSummary}</p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-800">Decision Center</h3>
            <div className="flex items-center gap-3">
              <button
                onClick={handleDraftBulkOrder}
                disabled={selectedRows.size === 0}
                className="flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>⚡</span>
                Draft Bulk Order
              </button>
            </div>
          </div>
          <div className="mt-4 rounded-xl border border-slate-200">
            <div className="relative overflow-visible">
              <div className="grid grid-cols-[60px_50px_60px_1fr_1fr_1fr_1fr_200px] items-center gap-x-6 bg-slate-100 px-6 py-3 text-xs font-semibold uppercase text-slate-500">
              <div className="flex items-center justify-start">
                <input
                  ref={selectAllCheckboxRef}
                  type="checkbox"
                  onChange={toggleSelectAll}
                  className="h-4 w-4 rounded border-slate-300 text-[#00388D] focus:ring-2 focus:ring-[#00388D]"
                  aria-label="Select all rows"
                />
              </div>
              <div className="flex items-center gap-1.5 text-left">
                <span>STATUS</span>
                <div className="group relative inline-flex">
                  <svg
                    className="h-3.5 w-3.5 text-slate-400 cursor-help hover:text-slate-600"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <div className="opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto absolute left-1/2 -translate-x-1/2 top-full mt-2 z-[9999] w-80 rounded-lg border-2 border-blue-300 bg-white p-4 shadow-xl transition-opacity duration-200">
                    <p className="text-[10px] font-semibold text-slate-700 mb-3">Alert Status</p>
                    <div className="space-y-3 text-[10px] text-slate-600">
                      <div className="flex items-start gap-2">
                        <div className="flex h-3 w-3 flex-shrink-0 items-center justify-center rounded-full bg-red-500 mt-0.5">
                          <div className="h-1.5 w-1.5 rounded-full bg-white"></div>
                        </div>
                        <div>
                          <p className="text-slate-600">
                            Indicates a current inventory that falls at or below the 25% point above safety stock and between the midpoint average and safety stock (upper) and safety stock (lower).
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="flex h-3 w-3 flex-shrink-0 items-center justify-center rounded-full bg-yellow-400 mt-0.5">
                          <div className="h-1.5 w-1.5 rounded-full bg-white"></div>
                        </div>
                        <div>
                          <p className="text-slate-600">
                            Reflects a current inventory balance that falls at or below the midpoint (50%) between the average and safety stock.
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="absolute left-1/2 -translate-x-1/2 bottom-full border-4 border-transparent border-b-white"></div>
                    <div className="absolute left-1/2 -translate-x-1/2 bottom-full -mb-0.5 border-4 border-transparent border-b-blue-300"></div>
                  </div>
                </div>
              </div>
              <div className="text-left">IMAGE</div>
              <div className="text-left">ITEM</div>
              <div className="text-left">EST. ON-HAND</div>
              <div className="text-left">RECOMMENDED ORDER QTY</div>
              <div className="text-left">MOQ</div>
              <div className="text-right">ACTION</div>
            </div>
            </div>
            <div className="overflow-x-auto">
            {tableRows.map((row, index) => {
              // Use the recommendedOrderQty from row data to match sidebar information
              const calculatedOrderQty = row.recommendedOrderQty || 0
              
              return (
              <div
                key={`pi-row-${index}`}
                onClick={() => handleSkuSelect(index)}
                className={`grid grid-cols-[60px_50px_60px_1fr_1fr_1fr_1fr_200px] items-center gap-x-6 border-t border-slate-200 px-6 py-4 text-sm text-slate-600 cursor-pointer transition-colors ${
                  selectedSkuIndex === index ? 'bg-blue-50 border-blue-200' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-start">
                  <input
                    type="checkbox"
                    checked={selectedRows.has(index)}
                    onChange={() => toggleRowSelection(index)}
                    onClick={(e) => e.stopPropagation()}
                    className="h-4 w-4 rounded border-slate-300 text-[#00388D] focus:ring-2 focus:ring-[#00388D]"
                  />
                </div>
                <div className="flex items-center justify-start">
                  {row.status === 'red' ? (
                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-red-500">
                      <svg
                        className="h-3 w-3 text-white"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                  ) : (
                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-yellow-400">
                      <svg
                        className="h-3 w-3 text-white"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-start">
                  <img
                    src={`/${row.sku}.jpg`}
                    alt={row.itemName}
                    className="h-12 w-12 rounded-lg border border-slate-200 object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.style.display = 'none'
                    }}
                  />
                </div>
                <div className="flex flex-col text-left">
                  <span className="font-semibold text-slate-700">{row.itemName}</span>
                  <span className="text-xs text-slate-400">{row.sku}</span>
                </div>
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => adjustOnHand(index, -1)}
                    className="flex h-7 w-7 items-center justify-center rounded border border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                  >
                    <span className="text-sm">−</span>
                  </button>
                  <input
                    type="number"
                    value={onHandValues[index] || 0}
                    onChange={(e) =>
                      setOnHandValues((prev) => ({
                        ...prev,
                        [index]: Math.max(0, parseInt(e.target.value) || 0),
                      }))
                    }
                    className="h-7 w-16 rounded border border-slate-300 px-2 text-center text-sm text-slate-700"
                  />
                  <button
                    type="button"
                    onClick={() => adjustOnHand(index, 1)}
                    className="flex h-7 w-7 items-center justify-center rounded border border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                  >
                    <span className="text-sm">+</span>
                  </button>
                </div>
                <div className="text-left text-slate-700 font-semibold">{calculatedOrderQty}</div>
                <div className="text-left text-slate-700">{row.moq}</div>
                <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                  <button
                    className="rounded-md bg-[#00388D] px-3 py-1 text-xs font-semibold text-white hover:bg-[#002d6b]"
                    onClick={() => setAcceptedItem(`${row.sku} — ${row.itemName}`)}
                  >
                    Accept
                  </button>
                  <button
                    className="rounded-md border border-[#00388D] bg-white px-3 py-1 text-xs font-semibold text-[#00388D] hover:bg-slate-50"
                    onClick={() => {
                      const currentOnHand = onHandValues[index] || 0
                      const initialOrderQty = row.recommendedOrderQty || 0
                      setOverrideItem({
                        name: row.itemName,
                        location: row.location,
                        onHand: currentOnHand,
                        moq: row.moq,
                        recommended: row.recommended,
                        rowIndex: index,
                      })
                      setOverrideFormData({
                        estimatedInventory: currentOnHand,
                        orderQuantity: initialOrderQty,
                      })
                    }}
                  >
                    Override
                  </button>
                </div>
              </div>
            )})}
            </div>
          </div>
        </section>

        </div>

        <aside className="flex items-start gap-3">
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white px-2 py-3 shadow-sm">
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500"
              aria-label={sidebarOpen ? 'Collapse tools panel' : 'Expand tools panel'}
            >
              {sidebarOpen ? '←' : '→'}
            </button>
            {[
              { label: 'Forecast', icon: '📈' },
              { label: 'Ask BluePilot', icon: '💬' },
              { label: 'Activity', icon: '📊' },
            ].map((tool) => (
              <button
                key={tool.label}
                type="button"
                onClick={() => {
                  setActiveTool(tool.label as 'Forecast' | 'Ask BluePilot' | 'Activity')
                  setSidebarOpen(true)
                }}
                className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                  sidebarOpen && activeTool === tool.label
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 text-slate-500'
                }`}
                aria-label={tool.label}
              >
                {tool.icon}
              </button>
            ))}
          </div>

          {sidebarOpen && (
            <div className="w-80 space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-700">Tools</p>
              </div>
              <div className="space-y-2 text-sm">
                {(['Forecast', 'Ask BluePilot', 'Activity'] as const).map((label) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setActiveTool(label)}
                    className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left ${
                      activeTool === label
                        ? 'border-slate-200 bg-slate-50 font-semibold text-slate-700'
                        : 'border-slate-200 text-slate-500'
                    }`}
                  >
                    <span className="text-base">•</span>
                    {label}
                  </button>
                ))}
              </div>
              {!selectedSku ? (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center">
                  <p className="text-sm text-slate-600">Select an item from the table to view insights</p>
                </div>
              ) : (
                <>
                  {activeTool === 'Forecast' && selectedSkuDetails && (
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <p className="text-xs font-semibold uppercase text-slate-400">Exec Summary</p>
                      <p className="mt-3 text-sm text-slate-700">{selectedSkuDetails.summary}</p>
                      <p className="mt-4 text-sm font-semibold text-slate-700">Recommended Actions</p>
                      <p className="mt-2 text-sm text-slate-600">
                        Review the recommended order quantity and place order to meet MOQ requirements while maintaining optimal inventory levels.
                      </p>
                    </div>
                  )}

                  {activeTool === 'Ask BluePilot' && selectedSkuDetails && (
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <p className="text-xs font-semibold uppercase text-slate-400">Quick Prompts</p>
                      <div className="mt-3 space-y-2">
                        {selectedSkuDetails.prompts.map((prompt, idx) => (
                          <button
                            key={idx}
                            onClick={() => handlePromptClick(prompt)}
                            className="w-full rounded-lg border border-slate-200 bg-white p-2 text-left text-xs text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-colors"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                      <div className="mt-4 max-h-64 overflow-y-auto space-y-3">
                        {askMessages.map((msg, idx) => (
                          <div
                            key={idx}
                            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-[85%] rounded-lg p-2 text-xs ${
                                msg.role === 'user'
                                  ? 'bg-[#00388D] text-white'
                                  : 'bg-white border border-slate-200 text-slate-700'
                              }`}
                            >
                              {msg.role === 'assistant' ? (
                                <AssistantMessage content={msg.content} />
                              ) : (
                                <div className="whitespace-pre-wrap">{msg.content}</div>
                              )}
                            </div>
                          </div>
                        ))}
                        {isAskLoading && (
                          <div className="flex justify-start">
                            <div className="bg-white border border-slate-200 rounded-lg p-2">
                              <div className="flex gap-1">
                                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                      <form onSubmit={handleAskSubmit} className="mt-4 flex items-center gap-2">
                        <input
                          type="text"
                          value={askInput}
                          onChange={(e) => setAskInput(e.target.value)}
                          placeholder="Ask about inventory, caps, signals..."
                          className="h-9 flex-1 rounded-full border border-slate-200 bg-white px-3 text-xs outline-none focus:border-[#00388D]"
                        />
                        <button
                          type="submit"
                          disabled={!askInput.trim() || isAskLoading}
                          className="rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Ask
                        </button>
                      </form>
                    </div>
                  )}

                  {activeTool === 'Activity' && selectedSkuDetails && (
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                      <p className="text-xs font-semibold uppercase text-slate-400">Recent Activity</p>
                      <div className="mt-3 space-y-3">
                        {selectedSkuDetails.activity.map((activity, idx) => (
                          <div key={idx} className="rounded-lg border border-slate-200 bg-white p-3">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  {activity.type === 'stockout' && <span className="text-red-500">⚠</span>}
                                  {activity.type === 'order' && <span className="text-blue-500">📦</span>}
                                  {activity.type === 'sale' && <span className="text-green-500">💰</span>}
                                  {activity.type === 'forecast' && <span className="text-yellow-500">📈</span>}
                                  <p className="font-semibold text-slate-700 text-xs">{selectedSku.sku}</p>
                                </div>
                                <p className="text-xs text-slate-500 mt-1">{activity.description}</p>
                              </div>
                              <p className="text-[10px] text-slate-400 ml-2">{new Date(activity.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {selectedSkuDetails && (
                    <div className="space-y-4 max-h-[calc(100vh-400px)] overflow-y-auto">
                      <SkuReferenceBox
                        sku={selectedSku.sku}
                        name={selectedSku.itemName}
                        actual={onHandValues[selectedSkuIndex!] || 0}
                        forecast={selectedSku.recommended}
                        safety={Math.ceil(selectedSku.recommended * 0.3)}
                        relatedParts={selectedSkuDetails.relatedParts}
                      />
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </aside>
      </div>
      {overrideItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <p className="text-sm font-semibold text-slate-800">Override Order</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOverrideItem(null)
                  setOverrideFormData(null)
                }}
                className="text-lg text-slate-400 hover:text-slate-600"
              >
                ×
              </button>
            </div>
            <div className="space-y-4 px-5 py-5 text-sm text-slate-600">
              <div className="flex items-start gap-4">
                <img
                  src={`/${overrideItem.name.split(' — ')[0]}.jpg`}
                  alt={overrideItem.name}
                  className="h-16 w-16 flex-shrink-0 rounded-lg border border-slate-200 object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement
                    target.style.display = 'none'
                  }}
                />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-800">{overrideItem.name}</p>
                  <p className="text-xs text-slate-500">{overrideItem.location}</p>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500">Estimated Inventory</label>
                <input
                  type="number"
                  value={overrideFormData?.estimatedInventory ?? overrideItem.onHand}
                  onChange={(e) =>
                    setOverrideFormData((prev) => ({
                      ...prev!,
                      estimatedInventory: Math.max(0, parseInt(e.target.value) || 0),
                    }))
                  }
                  className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500">Order Quantity</label>
                <input
                  type="number"
                  value={overrideFormData?.orderQuantity ?? Math.max(0, overrideItem.recommended - overrideItem.onHand)}
                  onChange={(e) =>
                    setOverrideFormData((prev) => ({
                      ...prev!,
                      orderQuantity: Math.max(0, parseInt(e.target.value) || 0),
                    }))
                  }
                  className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
                <p className="mt-2 text-xs text-slate-400">
                  Recommended: {overrideItem.recommended} units
                </p>
                <div className="mt-2 space-y-1">
                  <p className="flex items-center gap-1 text-xs text-amber-600">
                    <span>⚠</span>
                    Must order in multiples of {overrideItem.moq} (Case ({overrideItem.moq}))
                  </p>
                  <p className="flex items-center gap-1 text-xs text-amber-600">
                    <span>⚠</span>
                    DC cap: max 20 units
                  </p>
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase text-slate-400">Recent Demand Context</p>
                <div className="mt-3 space-y-3 text-xs text-slate-600">
                  <div className="rounded-lg border border-slate-200 bg-white p-3">
                    <p className="font-semibold text-slate-700">Baseline demand</p>
                    <p className="mt-1">
                      Reflects normal everyday sales without promotions or markdowns.
                    </p>
                  </div>
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-emerald-700">Strategic promo lift (+18%)</p>
                      <span className="rounded-full border border-emerald-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        Included
                      </span>
                    </div>
                    <p className="mt-1 text-emerald-700">
                      Corporate-authorized promotion contributed to higher demand during the promo window.
                    </p>
                  </div>
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-amber-700">Manager markdown spike</p>
                      <span className="rounded-full border border-amber-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                        Excluded
                      </span>
                    </div>
                    <p className="mt-1 text-amber-700">
                      Sales spike driven by short-code price markdowns. This demand is not used in order recommendations to prevent over-ordering.
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setOverrideItem(null)
                    setOverrideFormData(null)
                  }}
                  className="rounded-md border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (overrideFormData && overrideItem?.rowIndex !== undefined) {
                      // Update the on-hand value in the table
                      setOnHandValues((prev) => ({
                        ...prev,
                        ...(overrideItem.rowIndex !== undefined && {
                          [overrideItem.rowIndex]: overrideFormData.estimatedInventory,
                        }),
                      }))
                      // Show success message
                      setAcceptedItem(`${overrideItem.name} - Override saved`)
                      // Close the modal
                      setOverrideItem(null)
                      setOverrideFormData(null)
                    }
                  }}
                  className="rounded-md bg-[#00388D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#002d6b]"
                >
                  Save Override
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {acceptedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100">
              <span className="text-2xl text-emerald-600">✓</span>
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-800">Order Placed</h3>
            <p className="mt-2 text-sm text-slate-600">
              Your order for <span className="font-semibold">{acceptedItem}</span> has been confirmed and sent successfully.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Order ID: ORD-{Math.random().toString(36).substring(2, 8).toUpperCase()}
            </p>
            <button
              type="button"
              onClick={() => setAcceptedItem(null)}
              className="mt-6 w-full rounded-md bg-[#00388D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#002d6b]"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {bulkOrderOpen && (
        <div className="fixed inset-y-0 right-0 z-50 w-96 border-l border-slate-200 bg-white shadow-xl">
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-slate-800">Bulk Order</h3>
                <span className="rounded-full bg-[#00388D] px-2 py-0.5 text-xs font-semibold text-white">
                  {bulkOrderItems.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setBulkOrderOpen(false)}
                className="text-lg text-slate-400 hover:text-slate-600"
              >
                ×
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <div className="mb-4">
                <p className="text-xs font-semibold uppercase text-slate-400">Items</p>
              </div>
              <div className="space-y-3">
                {bulkOrderItems.map((item) => {
                  const quantity = bulkOrderQuantities[item.sku] || item.quantity
                  const originalRecommended = item.quantity
                  const isManuallyAdjusted = quantity !== originalRecommended
                  const moqStatus = getMoqStatus(quantity, item.moq)
                  return (
                    <div
                      key={item.sku}
                      className="rounded-lg border border-slate-200 bg-slate-50 p-3"
                    >
                      <div className="flex items-start gap-3">
                        <img
                          src={`/${item.sku}.jpg`}
                          alt={item.itemName}
                          className="h-12 w-12 flex-shrink-0 rounded-lg border border-slate-200 object-cover bg-slate-100"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement
                            target.style.display = 'none'
                          }}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                {item.status === 'red' && (
                                  <div className="flex h-4 w-4 items-center justify-center rounded-full bg-red-500">
                                    <svg
                                      className="h-2.5 w-2.5 text-white"
                                      fill="currentColor"
                                      viewBox="0 0 20 20"
                                    >
                                      <path
                                        fillRule="evenodd"
                                        d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                                        clipRule="evenodd"
                                      />
                                    </svg>
                                  </div>
                                )}
                                <p className="text-xs font-semibold text-slate-700 line-clamp-1">
                                  {item.itemName}
                                </p>
                              </div>
                              <p className="mt-1 text-[10px] text-slate-400">{item.sku}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromBulkOrder(item.sku)}
                              className="flex-shrink-0 text-slate-400 hover:text-slate-600"
                            >
                              ×
                            </button>
                          </div>
                          <div className="mt-2 flex items-center gap-2">
                            <button
                              type="button"
                              className={`rounded-md px-2 py-1 text-[10px] font-semibold ${
                                isManuallyAdjusted
                                  ? 'bg-red-100 text-red-700'
                                  : moqStatus.met
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-amber-100 text-amber-700'
                              }`}
                            >
                              BluePilot recommendation: {originalRecommended} units
                            </button>
                          </div>
                          <div className="mt-3 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => adjustBulkQuantity(item.sku, -1)}
                              className="flex h-7 w-7 items-center justify-center rounded border border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                            >
                              <span className="text-xs">−</span>
                            </button>
                            <input
                              type="number"
                              value={quantity}
                              onChange={(e) =>
                                setBulkOrderQuantities((prev) => ({
                                  ...prev,
                                  [item.sku]: Math.max(0, parseInt(e.target.value) || 0),
                                }))
                              }
                              className="h-7 w-16 rounded border border-slate-300 px-2 text-center text-xs text-slate-700"
                            />
                            <button
                              type="button"
                              onClick={() => adjustBulkQuantity(item.sku, 1)}
                              className="flex h-7 w-7 items-center justify-center rounded border border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                            >
                              <span className="text-xs">+</span>
                            </button>
                            <span className="ml-2 text-[10px] text-slate-400">±1 unit</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
            <div className="border-t border-slate-200 px-5 py-4">
              <div className="mb-3 flex items-center gap-2 text-xs text-slate-600">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  ✓
                </span>
                <span>Bulk order updated: {bulkOrderItems.length} items added</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAcceptedItem(`Bulk order with ${bulkOrderItems.length} items`)
                  setBulkOrderOpen(false)
                }}
                className="w-full rounded-md bg-[#00388D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#002d6b]"
              >
                Submit Bulk Order
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}
