'use client'

type RelatedPart = {
  sku: string
  name: string
  reason: string
}

type SkuReferenceBoxProps = {
  sku: string
  name: string
  actual: number
  forecast: number
  safety: number
  relatedParts?: RelatedPart[]
  date?: string
}

export default function SkuReferenceBox({
  sku,
  name,
  actual,
  forecast,
  safety,
  relatedParts = [],
  date = 'Jan 10',
}: SkuReferenceBoxProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-start gap-3">
        <img
          src={`/${sku}.jpg`}
          alt={name}
          className="h-12 w-12 flex-shrink-0 rounded-lg border border-slate-200 object-cover bg-slate-100"
          loading="lazy"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold uppercase text-slate-400">Quick Reference</p>
              <p className="mt-2 text-sm font-semibold text-slate-700">{sku}</p>
              <p className="text-xs text-slate-500 line-clamp-2">{name}</p>
            </div>
            <p className="text-xs text-slate-400 whitespace-nowrap ml-2">As of {date}</p>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs text-slate-600">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
              <p className="text-[10px] text-slate-400">Actual</p>
              <p className="mt-1 text-sm font-semibold text-slate-800">{actual}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
              <p className="text-[10px] text-slate-400">Forecast</p>
              <p className="mt-1 text-sm font-semibold text-slate-800">{forecast}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
              <p className="text-[10px] text-slate-400">Safety</p>
              <p className="mt-1 text-sm font-semibold text-slate-800">{safety}</p>
            </div>
          </div>
          {relatedParts.length > 0 && (
            <div className="mt-4 border-t border-slate-200 pt-3">
              <p className="text-[10px] font-semibold uppercase text-slate-400 mb-2">Related Parts</p>
              <div className="space-y-2">
                {relatedParts.map((part, idx) => (
                  <div key={idx} className="rounded-lg border border-slate-200 bg-slate-50 p-2">
                    <div className="flex items-start gap-2">
                      <img
                        src={`/${part.sku}.jpg`}
                        alt={part.name}
                        className="h-8 w-8 flex-shrink-0 rounded border border-slate-200 object-cover bg-slate-100"
                        loading="lazy"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-semibold text-slate-700">{part.sku}</p>
                        <p className="text-[10px] text-slate-500 line-clamp-1">{part.name}</p>
                        <p className="text-[9px] text-slate-400 mt-0.5">{part.reason}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
