'use client'
import { useMemo } from 'react'
import { WidgetCard } from './widgetCard'

export function ReportCards({user,owned,onSale}) {

  const monthlyWidgets = useMemo(() => [
    { id: 1, name: 'Domains', period: 'month', prefix: '', bg: 'white' },
    { id: 2, name: 'Sales', period: 'month', prefix: '', bg: 'white' },
    { id: 3, name: 'Domain Views', period: 'month', prefix: '', bg: 'red' },
    { id: 4, name: 'Costs', period: 'month', prefix: '$', bg: 'white' },
    { id: 5, name: 'Revenues', period: 'month', prefix: '$', bg: 'red' }
  ], [])
  
  const summaryWidgets = useMemo(() => [
    { id: 2, name: 'Sales Platform', period: 'year', prefix: '', type: 'text', bg: 'red' },
    { id: 5, name: 'Domain Per TLD', period: 'year', prefix: '', type: 'text', bg: 'red' },
    { id: 6, name: 'Domain Per Registrar', period: 'year', prefix: '', type: 'text', bg: 'red' }
  ], [])

  return (
    <div>
        <div className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {monthlyWidgets.map((widget) => (
              <WidgetCard
                key={widget.id} 
                widget={widget}
                owned={owned}
                onSale={onSale}
                user={user}
              />
            ))}
          </div>
        </div>

        <div className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {summaryWidgets.map((widget) => (
              <WidgetCard 
                key={widget.id} 
                widget={widget} 
                owned={owned}
                onSale={onSale}
                user={user}
              />
            ))}
          </div>
        </div>
    </div>
  )
}

export default ReportCards