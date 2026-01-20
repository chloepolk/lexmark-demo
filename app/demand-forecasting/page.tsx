'use client'

import { useState, useRef, useEffect } from 'react'

import Layout from '@/components/Layout'
import SkuReferenceBox from '@/components/SkuReferenceBox'
import useTypewriter from '@/hooks/useTypewriter'

function AssistantMessage({ content }: { content: string }) {
  const typedContent = useTypewriter(content, 15)
  return <div className="text-xs whitespace-pre-wrap">{typedContent}</div>
}

export default function DemandForecastingPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeTool, setActiveTool] = useState<'Forecast' | 'Ask BluePilot' | 'Activity'>('Forecast')
  const executiveSummaryText =
    'Demand signals point to stable overall inventory with localized uplift in EMEA North. Forecast adjustments prioritize high-turn consumables while maintaining service level targets.'
  const typedExecutiveSummary = useTypewriter(executiveSummaryText, 25)
  const [overrideItem, setOverrideItem] = useState<{
    name: string
    location: string
    onHand: number
    moq: number
    recommended: number
  } | null>(null)
  const [reviewItem, setReviewItem] = useState<{
    itemName: string
    sku: string
    subtitle: string
    body: string
    suggestedOrder: number
    reason: string
  } | null>(null)
  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set())
  const selectAllCheckboxRef = useRef<HTMLInputElement>(null)
  const [onHandValues, setOnHandValues] = useState<{ [key: number]: number }>({
    0: 15,
    1: 12,
    2: 8,
    3: 18,
    4: 14,
    5: 9,
    6: 11,
    7: 6,
    8: 5,
    9: 12,
    10: 25,
    11: 8,
    12: 30,
    13: 7,
    14: 15,
  })
  const [bulkOrderOpen, setBulkOrderOpen] = useState(false)
  const [bulkOrderItems, setBulkOrderItems] = useState<Array<{
    itemName: string
    sku: string
    moq: number
    quantity: number
    location: string
    status: 'High' | 'Medium'
  }>>([])
  const [bulkOrderQuantities, setBulkOrderQuantities] = useState<{ [key: string]: number }>({})
  const [acceptedItem, setAcceptedItem] = useState<string | null>(null)
  const [selectedSkuIndex, setSelectedSkuIndex] = useState<number | null>(null)
  const [askMessages, setAskMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([])
  const [askInput, setAskInput] = useState('')
  const [isAskLoading, setIsAskLoading] = useState(false)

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
    const totalRows = 15 // Number of rows in the table
    const allSelected = selectedRows.size === totalRows
    
    if (allSelected) {
      setSelectedRows(new Set())
    } else {
      setSelectedRows(new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]))
    }
  }

  useEffect(() => {
    if (selectAllCheckboxRef.current) {
      const allSelected = selectedRows.size === 15
      const someSelected = selectedRows.size > 0 && selectedRows.size < 15
      selectAllCheckboxRef.current.checked = allSelected
      selectAllCheckboxRef.current.indeterminate = someSelected
    }
  }, [selectedRows])

  const adjustOnHand = (index: number, delta: number) => {
    setOnHandValues((prev) => ({
      ...prev,
      [index]: Math.max(0, (prev[index] || 0) + delta),
    }))
  }

  const tableRows = [
    {
      status: 'High' as 'High' | 'Medium',
      color: 'bg-red-500',
      id: '78C20M0',
      description: 'Lexmark Magenta Return Programme Toner Cartridge',
      issue: 'Seasonal peak in EMEA North',
      onHand: 15,
      moq: 8,
      rec: 24,
    },
    {
      status: 'High' as 'High' | 'Medium',
      color: 'bg-red-500',
      id: '74C2HKE',
      description: 'Lexmark 20 K, Black',
      issue: 'Rising demand from service renewals',
      onHand: 12,
      moq: 10,
      rec: 22,
    },
    {
      status: 'High' as 'High' | 'Medium',
      color: 'bg-red-500',
      id: '76C00C0',
      description: 'Lexmark Toner Cyan 11,5k',
      issue: 'Increased color printing demand',
      onHand: 8,
      moq: 6,
      rec: 16,
    },
    {
      status: 'High' as 'High' | 'Medium',
      color: 'bg-red-500',
      id: '58D2H0E',
      description: 'Lexmark Black High Yield Corporate Toner Cartridge',
      issue: 'Seasonal peak in EMEA North',
      onHand: 18,
      moq: 10,
      rec: 28,
    },
    {
      status: 'High' as 'High' | 'Medium',
      color: 'bg-red-500',
      id: '70C2HKE',
      description: 'Lexmark Toner Black',
      issue: 'Consistent high-volume usage',
      onHand: 14,
      moq: 8,
      rec: 20,
    },
    {
      status: 'High' as 'High' | 'Medium',
      color: 'bg-red-500',
      id: '40X8431',
      description: 'Lexmark ADF Maintenance Kit',
      issue: 'Consistent paper-feed errors across fleet',
      onHand: 9,
      moq: 6,
      rec: 14,
    },
    {
      status: 'Medium' as 'High' | 'Medium',
      color: 'bg-yellow-400',
      id: '54G0P00',
      description: 'Lexmark 540P 125K Photoconductor Unit',
      issue: 'Elevated replacement rate',
      onHand: 11,
      moq: 4,
      rec: 16,
    },
    {
      status: 'Medium' as 'High' | 'Medium',
      color: 'bg-yellow-400',
      id: '40X8265',
      description: 'Lexmark ACM clutch',
      issue: 'Localized service spike',
      onHand: 6,
      moq: 4,
      rec: 12,
    },
    {
      status: 'High' as 'High' | 'Medium',
      color: 'bg-red-500',
      id: '40X5152',
      description: 'Lexmark Pick Roll Pick Arm',
      issue: 'Critical component, low stock',
      onHand: 5,
      moq: 10,
      rec: 15,
    },
    {
      status: 'High' as 'High' | 'Medium',
      color: 'bg-red-500',
      id: '55B2H0E',
      description: 'Lexmark High Yield Corporate Black Toner Cartridge, 160 x 170 x 370 mm, 1.18 kg',
      issue: 'High demand, potential stock-out',
      onHand: 12,
      moq: 20,
      rec: 30,
    },
    {
      status: 'Medium' as 'High' | 'Medium',
      color: 'bg-yellow-400',
      id: '55B2000',
      description: 'Lexmark Return Programme Black Toner Cartridge, 160 x 170 x 370 mm, 0.97 kg',
      issue: 'Steady demand, optimize inventory',
      onHand: 25,
      moq: 15,
      rec: 25,
    },
    {
      status: 'High' as 'High' | 'Medium',
      color: 'bg-red-500',
      id: '75M20C0',
      description: 'Lexmark CS531, 632, CX532, 635 Cyan Return Programme 2K Toner Cartridge',
      issue: 'Specific model, increasing demand',
      onHand: 8,
      moq: 10,
      rec: 18,
    },
    {
      status: 'Medium' as 'High' | 'Medium',
      color: 'bg-yellow-400',
      id: '76C00K0',
      description: 'Lexmark Toner Black 18,5k',
      issue: 'Standard consumable, reorder point reached',
      onHand: 30,
      moq: 20,
      rec: 40,
    },
    {
      status: 'High' as 'High' | 'Medium',
      color: 'bg-red-500',
      id: '52D2X00',
      description: 'Lexmark 522X Black Return Program Toner Cartridge with Extra High Yield',
      issue: 'High yield, critical for large accounts',
      onHand: 7,
      moq: 10,
      rec: 17,
    },
    {
      status: 'Medium' as 'High' | 'Medium',
      color: 'bg-yellow-400',
      id: '76C00M0',
      description: 'Lexmark Toner Magenta 11,5k',
      issue: 'Color toner, maintain safety stock',
      onHand: 15,
      moq: 10,
      rec: 20,
    },
  ]

  const handleDraftBulkOrder = () => {
    const selectedItems = Array.from(selectedRows).map((index) => {
      const row = tableRows[index]
      const currentOnHand = onHandValues[index] || 0
      const quantity = Math.max(0, row.rec - currentOnHand)
      return {
        itemName: row.description,
        sku: row.id,
        moq: row.moq,
        quantity: Math.max(row.moq, quantity), // Ensure it meets MOQ
        location: 'EMEA North',
        status: row.status,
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

  // SKU-specific data
  const skuDetails: { [key: string]: {
    summary: string
    relatedParts: Array<{ sku: string; name: string; reason: string }>
    activity: Array<{ type: 'stockout' | 'sale' | 'order' | 'forecast'; date: string; description: string }>
    prompts: string[]
  } } = {
    '78C20M0': {
      summary: 'Seasonal peak in EMEA North is driving increased demand. Current stock levels are insufficient to meet projected 30-day requirements.',
      relatedParts: [
        { sku: '76C00C0', name: 'Lexmark Toner Cyan 11,5k', reason: 'Color toner set' },
        { sku: '76C00K0', name: 'Lexmark Toner Black 18,5k', reason: 'Color toner set' },
      ],
      activity: [
        { type: 'forecast', date: '2026-01-18', description: 'Forecast updated: +18% seasonal increase' },
        { type: 'sale', date: '2026-01-15', description: 'Bulk sale: 20 units to corporate account' },
        { type: 'order', date: '2026-01-10', description: 'Order placed: 24 units' },
      ],
      prompts: [
        `What is the demand forecast for 78C20M0?`,
        `What is the stockout risk for 78C20M0?`,
        `How should I adjust inventory for 78C20M0?`,
      ],
    },
    '74C2HKE': {
      summary: 'Rising demand from service renewals is increasing consumption. Recommended order to maintain service levels.',
      relatedParts: [
        { sku: '70C2HKE', name: 'Lexmark Toner Black', reason: 'Similar product' },
        { sku: '58D2H0E', name: 'Lexmark Black High Yield Corporate Toner Cartridge', reason: 'Alternative option' },
      ],
      activity: [
        { type: 'sale', date: '2026-01-16', description: 'Service renewal: 15 units' },
        { type: 'forecast', date: '2026-01-12', description: 'Demand forecast raised by 10%' },
        { type: 'order', date: '2026-01-08', description: 'Standard replenishment: 22 units' },
      ],
      prompts: [
        `What is the current inventory status for 74C2HKE?`,
        `When should I reorder 74C2HKE?`,
        `What is the recommended order quantity for 74C2HKE?`,
      ],
    },
    '76C00C0': {
      summary: 'Increased color printing demand is driving higher consumption. Current levels need replenishment to meet forecast.',
      relatedParts: [
        { sku: '78C20M0', name: 'Lexmark Magenta Return Programme Toner Cartridge', reason: 'Color toner set' },
        { sku: '76C00M0', name: 'Lexmark Toner Magenta 11,5k', reason: 'Color toner set' },
      ],
      activity: [
        { type: 'sale', date: '2026-01-14', description: 'Color printing demand: 12 units' },
        { type: 'forecast', date: '2026-01-11', description: 'Forecast updated: +15% color printing' },
        { type: 'order', date: '2026-01-07', description: 'Order received: 16 units' },
      ],
      prompts: [
        `What is the demand trend for 76C00C0?`,
        `How much should I order for 76C00C0?`,
        `What is the inventory risk for 76C00C0?`,
      ],
    },
    '58D2H0E': {
      summary: 'Seasonal peak in EMEA North is driving increased demand. Recommended order quantity accounts for 80% confidence interval.',
      relatedParts: [
        { sku: '40X8431', name: 'Lexmark ADF Maintenance Kit', reason: 'Often ordered together' },
        { sku: '55B200E', name: 'Lexmark Toner Cartridge, Black, 3000 pages', reason: 'Complementary toner' },
      ],
      activity: [
        { type: 'forecast', date: '2026-01-17', description: 'Forecast raised by 8% for Q1' },
        { type: 'sale', date: '2026-01-13', description: 'Corporate account: 18 units' },
        { type: 'order', date: '2026-01-09', description: 'Bulk order: 28 units placed' },
      ],
      prompts: [
        `What is the seasonal demand forecast for 58D2H0E?`,
        `What is the recommended order for 58D2H0E?`,
        `How does 58D2H0E inventory compare to forecast?`,
      ],
    },
    '70C2HKE': {
      summary: 'Consistent high-volume usage requires regular replenishment. Current levels support operations with recommended order.',
      relatedParts: [
        { sku: '74C2HKE', name: 'Lexmark 20 K, Black', reason: 'Similar product' },
        { sku: '58D2H0E', name: 'Lexmark Black High Yield Corporate Toner Cartridge', reason: 'Alternative option' },
      ],
      activity: [
        { type: 'sale', date: '2026-01-15', description: 'High-volume usage: 14 units' },
        { type: 'order', date: '2026-01-11', description: 'Regular replenishment: 20 units' },
        { type: 'forecast', date: '2026-01-08', description: 'Demand forecast: stable' },
      ],
      prompts: [
        `What is the usage pattern for 70C2HKE?`,
        `What is the reorder recommendation for 70C2HKE?`,
        `How much inventory should I maintain for 70C2HKE?`,
      ],
    },
    '40X8431': {
      summary: 'Consistent paper-feed errors across fleet are increasing replacement frequency. Expedited replenishment recommended.',
      relatedParts: [
        { sku: '41X2511', name: 'Lexmark ADF separator pad', reason: 'Replacement part' },
        { sku: '40X8736', name: 'Lexmark ADF pick roll', reason: 'Common service combination' },
      ],
      activity: [
        { type: 'sale', date: '2026-01-14', description: 'Service calls: 9 units used' },
        { type: 'forecast', date: '2026-01-10', description: 'Forecast updated: +25% failure rate' },
        { type: 'order', date: '2026-01-06', description: 'Expedited order: 14 units' },
      ],
      prompts: [
        `What is the failure rate trend for 40X8431?`,
        `What is the recommended order for 40X8431?`,
        `How urgent is the reorder for 40X8431?`,
      ],
    },
    '54G0P00': {
      summary: 'Elevated replacement rate requires monitoring. Current inventory levels are adequate but should be maintained.',
      relatedParts: [
        { sku: '40X5152', name: 'Lexmark Pick Roll Pick Arm', reason: 'Related component' },
        { sku: '41X0918', name: 'Lexmark Roller pick, 2pcs', reason: 'Complementary part' },
      ],
      activity: [
        { type: 'sale', date: '2026-01-13', description: 'Replacement: 11 units' },
        { type: 'forecast', date: '2026-01-09', description: 'Replacement rate: elevated' },
        { type: 'order', date: '2026-01-05', description: 'Standard order: 16 units' },
      ],
      prompts: [
        `What is the replacement rate for 54G0P00?`,
        `What is the inventory status for 54G0P00?`,
        `Should I increase safety stock for 54G0P00?`,
      ],
    },
    '40X8265': {
      summary: 'Localized service spike is increasing demand. Monitor closely and maintain adequate stock levels.',
      relatedParts: [
        { sku: '40X5152', name: 'Lexmark Pick Roll Pick Arm', reason: 'Related component' },
        { sku: '41X0918', name: 'Lexmark Roller pick, 2pcs', reason: 'Common combination' },
      ],
      activity: [
        { type: 'sale', date: '2026-01-12', description: 'Localized spike: 6 units' },
        { type: 'forecast', date: '2026-01-08', description: 'Service spike identified' },
        { type: 'order', date: '2026-01-04', description: 'Order placed: 12 units' },
      ],
      prompts: [
        `What is causing the service spike for 40X8265?`,
        `What is the recommended action for 40X8265?`,
        `How much should I order for 40X8265?`,
      ],
    },
    '40X5152': {
      summary: 'Critical component with low stock. Immediate replenishment required to prevent service disruptions.',
      relatedParts: [
        { sku: '41X0918', name: 'Lexmark Roller pick, 2pcs', reason: 'Often ordered together' },
        { sku: '40X8736', name: 'Lexmark ADF pick roll', reason: 'Common service combination' },
      ],
      activity: [
        { type: 'stockout', date: '2025-12-28', description: 'Near stockout warning' },
        { type: 'order', date: '2026-01-03', description: 'Expedited order: 15 units' },
        { type: 'sale', date: '2026-01-11', description: 'Critical usage: 5 units' },
      ],
      prompts: [
        `What is the stockout risk for 40X5152?`,
        `How urgent is the reorder for 40X5152?`,
        `What is the recommended order for 40X5152?`,
      ],
    },
    '55B2H0E': {
      summary: 'High demand with potential stock-out risk. Recommended order to maintain service levels and prevent disruptions.',
      relatedParts: [
        { sku: '55B2000', name: 'Lexmark Return Programme Black Toner Cartridge', reason: 'Similar product' },
        { sku: '58D2H0E', name: 'Lexmark Black High Yield Corporate Toner Cartridge', reason: 'Alternative option' },
      ],
      activity: [
        { type: 'sale', date: '2026-01-16', description: 'High demand: 12 units' },
        { type: 'forecast', date: '2026-01-12', description: 'Stock-out risk identified' },
        { type: 'order', date: '2026-01-08', description: 'Bulk order: 30 units' },
      ],
      prompts: [
        `What is the stock-out risk for 55B2H0E?`,
        `What is the recommended order for 55B2H0E?`,
        `How should I manage inventory for 55B2H0E?`,
      ],
    },
    '55B2000': {
      summary: 'Steady demand with optimal inventory levels. Maintain current levels and monitor for changes.',
      relatedParts: [
        { sku: '55B2H0E', name: 'Lexmark High Yield Corporate Black Toner Cartridge', reason: 'Similar product' },
        { sku: '76C00K0', name: 'Lexmark Toner Black 18,5k', reason: 'Alternative option' },
      ],
      activity: [
        { type: 'sale', date: '2026-01-14', description: 'Steady sales: 25 units' },
        { type: 'forecast', date: '2026-01-10', description: 'Demand forecast: stable' },
        { type: 'order', date: '2026-01-06', description: 'Standard order: 25 units' },
      ],
      prompts: [
        `What is the inventory status for 55B2000?`,
        `Should I adjust inventory for 55B2000?`,
        `What is the demand forecast for 55B2000?`,
      ],
    },
    '75M20C0': {
      summary: 'Specific model with increasing demand. Monitor consumption and maintain adequate stock levels.',
      relatedParts: [
        { sku: '75M20K0', name: 'Lexmark CS531, 632, CX532, 635 Black Return Programme 2K Toner Cartridge', reason: 'Color set' },
        { sku: '75M20Y0', name: 'Lexmark CS531, 632, CX532, 635 Yellow Return Programme 2K Toner Cartridge', reason: 'Color set' },
      ],
      activity: [
        { type: 'sale', date: '2026-01-13', description: 'Model-specific demand: 8 units' },
        { type: 'forecast', date: '2026-01-09', description: 'Demand increasing' },
        { type: 'order', date: '2026-01-05', description: 'Order placed: 18 units' },
      ],
      prompts: [
        `What is the demand trend for 75M20C0?`,
        `What is the recommended order for 75M20C0?`,
        `How should I manage inventory for 75M20C0?`,
      ],
    },
    '76C00K0': {
      summary: 'Standard consumable at reorder point. Place order to maintain optimal inventory levels.',
      relatedParts: [
        { sku: '76C00C0', name: 'Lexmark Toner Cyan 11,5k', reason: 'Color toner set' },
        { sku: '76C00M0', name: 'Lexmark Toner Magenta 11,5k', reason: 'Color toner set' },
      ],
      activity: [
        { type: 'sale', date: '2026-01-15', description: 'Standard consumption: 30 units' },
        { type: 'forecast', date: '2026-01-11', description: 'Reorder point reached' },
        { type: 'order', date: '2026-01-07', description: 'Standard order: 40 units' },
      ],
      prompts: [
        `What is the reorder point for 76C00K0?`,
        `What is the recommended order for 76C00K0?`,
        `How much inventory should I maintain for 76C00K0?`,
      ],
    },
    '52D2X00': {
      summary: 'High yield cartridge critical for large accounts. Maintain adequate stock to support enterprise customers.',
      relatedParts: [
        { sku: '58D2H0E', name: 'Lexmark Black High Yield Corporate Toner Cartridge', reason: 'Similar product' },
        { sku: '55B2H0E', name: 'Lexmark High Yield Corporate Black Toner Cartridge', reason: 'Alternative option' },
      ],
      activity: [
        { type: 'sale', date: '2026-01-14', description: 'Enterprise account: 7 units' },
        { type: 'forecast', date: '2026-01-10', description: 'Large account demand' },
        { type: 'order', date: '2026-01-06', description: 'Order placed: 17 units' },
      ],
      prompts: [
        `What is the demand for 52D2X00?`,
        `What is the recommended order for 52D2X00?`,
        `How should I manage inventory for 52D2X00?`,
      ],
    },
    '76C00M0': {
      summary: 'Color toner requiring safety stock maintenance. Current levels adequate but monitor for changes.',
      relatedParts: [
        { sku: '76C00C0', name: 'Lexmark Toner Cyan 11,5k', reason: 'Color toner set' },
        { sku: '76C00K0', name: 'Lexmark Toner Black 18,5k', reason: 'Color toner set' },
      ],
      activity: [
        { type: 'sale', date: '2026-01-13', description: 'Color printing: 15 units' },
        { type: 'forecast', date: '2026-01-09', description: 'Safety stock maintained' },
        { type: 'order', date: '2026-01-05', description: 'Standard order: 20 units' },
      ],
      prompts: [
        `What is the safety stock for 76C00M0?`,
        `What is the recommended order for 76C00M0?`,
        `How should I manage inventory for 76C00M0?`,
      ],
    },
  }

  const selectedSku = selectedSkuIndex !== null ? tableRows[selectedSkuIndex] : null
  const selectedSkuDetails = selectedSku ? skuDetails[selectedSku.id] : null

  const handleSkuSelect = (index: number) => {
    setSelectedSkuIndex(index)
    setSidebarOpen(true)
    setAskMessages([])
    setAskInput('')
  }

  const generateAskResponse = (message: string, sku: string): string => {
    const lowerMessage = message.toLowerCase()
    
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
      const response = generateAskResponse(askInput, selectedSku.id)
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
      const response = generateAskResponse(prompt, selectedSku.id)
      const assistantMessage = { role: 'assistant' as const, content: response }
      setAskMessages((prev) => [...prev, assistantMessage])
      setIsAskLoading(false)
    }, 800)
  }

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
  ]

  const viewingSku = skuData[0]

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
          <h2 className="text-2xl font-bold text-slate-800">Demand Forecasting</h2>
          <div className="mt-3 text-sm text-slate-600">
            <p className="font-semibold text-slate-700">Executive Summary</p>
            <p className="mt-2">{typedExecutiveSummary}</p>
          </div>
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            {[
              {
                itemName: 'Lexmark Black High Yield Corporate Toner Cartridge',
                sku: '58D2H0E',
                subtitle: '30 Day Outlook',
                body:
                  'Expected demand is 800-1000 units with approximately 80% confidence. Reason: seasonal peak in EMEA North.',
                suggestedOrder: 28,
                reason: 'Seasonal peak in EMEA North is driving increased demand. Current stock levels are insufficient to meet projected 30-day requirements. Recommended order quantity accounts for 80% confidence interval and maintains service level targets.',
              },
              {
                itemName: 'Lexmark ADF Maintenance Kit',
                sku: '40X8431',
                subtitle: 'Failure trend increasing',
                body: 'Telemetry reports show consistent paper-feed errors across fleet.',
                suggestedOrder: 14,
                reason: 'Telemetry data indicates a 25% increase in paper-feed errors across the fleet, suggesting higher replacement frequency for ADF components. Current stock of 9 units is below recommended safety levels. Expedited replenishment recommended to prevent service disruptions.',
              },
            ].map((card, index) => (
              <div key={index} className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-start gap-4">
                  <img
                    src={`/${card.sku}.jpg`}
                    alt={card.itemName}
                    className="h-16 w-16 flex-shrink-0 rounded-lg border border-slate-200 object-cover bg-slate-100"
                  />
                  <div className="flex-1">
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-slate-700">{card.itemName}</span>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="text-xs text-slate-400">{card.sku}</span>
                        {card.subtitle && (
                          <>
                            <span className="text-xs text-slate-300">•</span>
                            <span className="text-xs text-slate-500">{card.subtitle}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <p className="mt-3 text-sm text-slate-600">{card.body}</p>
                    <button
                      onClick={() => setReviewItem(card)}
                      className="mt-4 rounded-md bg-[#00388D] px-3 py-2 text-xs font-semibold text-white hover:bg-[#002d6b]"
                    >
                      Review & Act
                    </button>
                  </div>
                </div>
              </div>
            ))}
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
          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
            <div className="grid grid-cols-[60px_60px_1fr_1fr_1fr_1fr_200px] items-center gap-x-6 bg-slate-100 px-6 py-3 text-xs font-semibold uppercase text-slate-500">
              <div className="flex items-center justify-start">
                <input
                  ref={selectAllCheckboxRef}
                  type="checkbox"
                  onChange={toggleSelectAll}
                  className="h-4 w-4 rounded border-slate-300 text-[#00388D] focus:ring-2 focus:ring-[#00388D]"
                  aria-label="Select all rows"
                />
              </div>
              <div className="text-left">IMAGE</div>
              <div className="text-left">ITEM</div>
              <div className="text-left">EST. ON-HAND</div>
              <div className="text-left">RECOMMENDED ORDER QTY</div>
              <div className="text-left">MOQ</div>
              <div className="text-right">ACTION</div>
            </div>
            {tableRows.map((row, index) => {
              const currentOnHand = onHandValues[index] || 0
              const recommendedOrderQty = Math.max(0, row.rec - currentOnHand)
              // Round up to nearest MOQ multiple if needed, but ensure it's at least MOQ if we need to order
              const calculatedOrderQty = recommendedOrderQty > 0 
                ? Math.max(row.moq, Math.ceil(recommendedOrderQty / row.moq) * row.moq)
                : 0
              
              return (
              <div
                key={`df-row-${index}`}
                onClick={() => handleSkuSelect(index)}
                className={`grid grid-cols-[60px_60px_1fr_1fr_1fr_1fr_200px] items-center gap-x-6 border-t border-slate-200 px-6 py-4 text-sm text-slate-600 cursor-pointer transition-colors ${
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
                  <img
                    src={`/${row.id}.jpg`}
                    alt={row.description}
                    className="h-12 w-12 rounded-lg border border-slate-200 object-cover bg-slate-100"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.style.display = 'none'
                    }}
                  />
                </div>
                <div className="flex flex-col text-left">
                  <span className="font-semibold text-slate-700">{row.description}</span>
                  <span className="text-xs text-slate-400">{row.id}</span>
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
                    onClick={() => setAcceptedItem(`${row.id} — ${row.description}`)}
                  >
                    Accept
                  </button>
                  <button
                    className="rounded-md border border-[#00388D] bg-white px-3 py-1 text-xs font-semibold text-[#00388D] hover:bg-slate-50"
                    onClick={() =>
                      setOverrideItem({
                        name: `${row.id} — ${row.description}`,
                        location: 'EMEA North',
                        onHand: onHandValues[index] || row.onHand,
                        moq: row.moq,
                        recommended: row.rec,
                      })
                    }
                  >
                    Override
                  </button>
                </div>
              </div>
            )})}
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
                      <p className="text-xs font-semibold uppercase text-slate-400">Executive Summary</p>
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
                                  <p className="font-semibold text-slate-700 text-xs">{selectedSku.id}</p>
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
                        sku={selectedSku.id}
                        name={selectedSku.description}
                        actual={onHandValues[selectedSkuIndex!] || 0}
                        forecast={selectedSku.rec}
                        safety={Math.ceil(selectedSku.rec * 0.3)}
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
                onClick={() => setOverrideItem(null)}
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
                  className="h-16 w-16 flex-shrink-0 rounded-lg border border-slate-200 object-cover bg-slate-100"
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
                  defaultValue={overrideItem.onHand}
                  className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500">Order Quantity</label>
                <input
                  type="number"
                  defaultValue={Math.max(0, overrideItem.recommended - overrideItem.onHand)}
                  className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
                <p className="mt-2 text-xs text-slate-400">
                  Recommended: {overrideItem.recommended} units
                </p>
                <p className="mt-1 text-xs text-orange-600">
                  ▲ Must order in multiples of {overrideItem.moq} (Case {overrideItem.moq})
                </p>
                <p className="mt-1 text-xs text-orange-600">▲ DC cap: max 20 units</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase text-slate-400">Recent Demand Context</p>
                <div className="mt-3 space-y-3 text-xs text-slate-600">
                  <div className="rounded-lg border border-slate-200 bg-white p-3">
                    <p className="font-semibold text-slate-700">Baseline demand</p>
                    <p className="mt-1">
                      Reflects normal usage without promotions or markdowns.
                    </p>
                  </div>
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-emerald-700">Strategic promo lift (+18%)</p>
                      <span className="rounded-full border border-emerald-200 px-2 py-0.5 text-[10px] text-emerald-700">
                        Included
                      </span>
                    </div>
                    <p className="mt-1 text-emerald-700">
                      Corporate-authorized promotion contributed to higher demand.
                    </p>
                  </div>
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-amber-700">Manager markdown spike</p>
                      <span className="rounded-full border border-amber-200 px-2 py-0.5 text-[10px] text-amber-700">
                        Excluded
                      </span>
                    </div>
                    <p className="mt-1 text-amber-700">
                      Short-term markdowns excluded to prevent over-ordering.
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOverrideItem(null)}
                  className="rounded-md border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button className="rounded-md bg-slate-900 px-4 py-2 text-xs font-semibold text-white">
                  Save Override
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {reviewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <p className="text-sm font-semibold text-slate-800">Review & Act</p>
              </div>
              <button
                type="button"
                onClick={() => setReviewItem(null)}
                className="text-lg text-slate-400 hover:text-slate-600"
              >
                ×
              </button>
            </div>
            <div className="space-y-4 px-5 py-5 text-sm text-slate-600">
              <div className="flex items-start gap-4">
                <img
                  src={`/${reviewItem.sku}.jpg`}
                  alt={reviewItem.itemName}
                  className="h-16 w-16 flex-shrink-0 rounded-lg border border-slate-200 object-cover bg-slate-100"
                />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-800">{reviewItem.itemName}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-xs text-slate-400">{reviewItem.sku}</span>
                    {reviewItem.subtitle && (
                      <>
                        <span className="text-xs text-slate-300">•</span>
                        <span className="text-xs text-slate-500">{reviewItem.subtitle}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase text-slate-400">Suggested Order Quantity</p>
                <div className="mt-3">
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-semibold text-[#00388D]">{reviewItem.suggestedOrder}</span>
                    <span className="text-xs text-slate-500">units</span>
                  </div>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500">Reasoning</label>
                <div className="mt-2 rounded-lg border border-slate-200 bg-white p-3">
                  <p className="text-sm text-slate-700">{reviewItem.reason}</p>
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase text-slate-400">Summary</p>
                <p className="mt-2 text-sm text-slate-600">{reviewItem.body}</p>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewItem(null)}
                  className="rounded-md border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button className="rounded-md bg-[#00388D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#002d6b]">
                  Accept Order
                </button>
              </div>
            </div>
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
                                {item.status === 'High' && (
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
    </Layout>
  )
}
