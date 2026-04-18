import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  AreaChart, Area
} from 'recharts';
import { Download, TrendingUp, TrendingDown, DollarSign, Calculator } from 'lucide-react';
import { Card, StatCard } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { formatCurrency } from '../../lib/utils';

const plData = [
  { month: 'Jan', revenue: 2400000, expenses: 1650000, profit: 750000 },
  { month: 'Feb', revenue: 2815000, expenses: 1780000, profit: 1035000 },
  { month: 'Mar', revenue: 3150000, expenses: 1820000, profit: 1330000 },
  { month: 'Apr', revenue: 3680000, expenses: 2100000, profit: 1580000 },
  { month: 'May', revenue: 3425000, expenses: 1950000, profit: 1475000 },
  { month: 'Jun', revenue: 4065000, expenses: 2250000, profit: 1815000 },
  { month: 'Jul', revenue: 4460000, expenses: 2350000, profit: 2110000 },
  { month: 'Aug', revenue: 3805000, expenses: 2080000, profit: 1725000 },
  { month: 'Sep', revenue: 4190000, expenses: 2180000, profit: 2010000 },
];

const expenseBreakdown = [
  { category: 'Rent', amount: 3320000, pct: 38 },
  { category: 'Salaries', amount: 2100000, pct: 24 },
  { category: 'Utilities', amount: 961000, pct: 11 },
  { category: 'Maintenance', amount: 700000, pct: 8 },
  { category: 'Marketing', amount: 612000, pct: 7 },
  { category: 'Supplies', amount: 525000, pct: 6 },
  { category: 'Insurance', amount: 350000, pct: 4 },
  { category: 'Other', amount: 175000, pct: 2 },
];

const cinemaFinancials = [
  { name: 'Mumbai', revenue: 4200000, expenses: 2180000, profit: 2020000, margin: 48.1 },
  { name: 'Delhi', revenue: 3600000, expenses: 1980000, profit: 1620000, margin: 45.0 },
  { name: 'Bangalore', revenue: 4800000, expenses: 2420000, profit: 2380000, margin: 49.6 },
  { name: 'Chennai', revenue: 1800000, expenses: 1350000, profit: 450000, margin: 25.0 },
];

export const AccountingPage: React.FC = () => {
  const [selectedMonth, setSelectedMonth] = useState('2025-04');

  const totalRevenue = plData.reduce((s, d) => s + d.revenue, 0);
  const totalExpenses = plData.reduce((s, d) => s + d.expenses, 0);
  const totalProfit = totalRevenue - totalExpenses;
  const profitMargin = ((totalProfit / totalRevenue) * 100).toFixed(1);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div />
        <div className="flex items-center gap-3">
          <input type="month" value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none" />
          <Button variant="outline" icon={<Download className="w-4 h-4" />}>Export PDF</Button>
          <Button variant="outline" icon={<Download className="w-4 h-4" />}>Export Excel</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Revenue" value={formatCurrency(totalRevenue)} icon={<TrendingUp className="w-5 h-5" />} change="+18.4% YoY" changeType="up" color="bg-emerald-50 text-emerald-600" />
        <StatCard title="Total Expenses" value={formatCurrency(totalExpenses)} icon={<TrendingDown className="w-5 h-5" />} change="+8.2% YoY" changeType="down" color="bg-red-50 text-red-600" />
        <StatCard title="Net Profit" value={formatCurrency(totalProfit)} icon={<DollarSign className="w-5 h-5" />} change="+32.1% YoY" changeType="up" color="bg-blue-50 text-blue-600" />
        <StatCard title="Profit Margin" value={`${profitMargin}%`} icon={<Calculator className="w-5 h-5" />} change="+4.2% vs last period" changeType="up" color="bg-amber-50 text-amber-600" />
      </div>

      <Card padding={false}>
        <div className="p-6 border-b border-slate-100">
          <h3 className="font-semibold text-slate-900">Profit & Loss Statement</h3>
          <p className="text-sm text-slate-500">Revenue vs Expenses vs Net Profit</p>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={plData} margin={{ top: 10, right: 24, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v / 100000).toFixed(0)}L`} />
            <Tooltip formatter={(v: number) => [formatCurrency(v), '']} contentStyle={{ borderRadius: 12, border: 'none', fontSize: 13 }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#10b981" strokeWidth={2} fill="url(#colorRevenue)" dot={false} />
            <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#ef4444" strokeWidth={2} fill="url(#colorExpenses)" dot={false} />
            <Area type="monotone" dataKey="profit" name="Net Profit" stroke="#3b82f6" strokeWidth={2.5} fill="url(#colorProfit)" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card padding={false}>
          <div className="p-6 border-b border-slate-100">
            <h3 className="font-semibold text-slate-900">Expense Breakdown</h3>
            <p className="text-sm text-slate-500">By category (YTD)</p>
          </div>
          <div className="divide-y divide-slate-100">
            {expenseBreakdown.map(item => (
              <div key={item.category} className="flex items-center gap-4 px-6 py-3">
                <div className="flex-1">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-slate-700">{item.category}</span>
                    <span className="text-slate-900 font-semibold">{formatCurrency(item.amount)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-slate-100 rounded-full">
                      <div className="h-1.5 bg-red-400 rounded-full" style={{ width: `${item.pct}%` }} />
                    </div>
                    <span className="text-xs text-slate-400">{item.pct}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card padding={false}>
          <div className="p-6 border-b border-slate-100">
            <h3 className="font-semibold text-slate-900">P&L by Cinema</h3>
            <p className="text-sm text-slate-500">Net profit per location</p>
          </div>
          <div className="divide-y divide-slate-100">
            {cinemaFinancials.map(cinema => (
              <div key={cinema.name} className="px-6 py-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-slate-900">{cinema.name}</span>
                  <span className={`text-sm font-bold ${cinema.profit > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                    {formatCurrency(cinema.profit)}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs text-slate-500 mb-2">
                  <span>Revenue: <strong className="text-slate-700">{formatCurrency(cinema.revenue)}</strong></span>
                  <span>Expenses: <strong className="text-slate-700">{formatCurrency(cinema.expenses)}</strong></span>
                  <span>Margin: <strong className={cinema.margin >= 40 ? 'text-emerald-600' : 'text-amber-600'}>{cinema.margin}%</strong></span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full">
                  <div className={`h-1.5 rounded-full ${cinema.margin >= 40 ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${cinema.margin}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card padding={false}>
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">Financial Summary (Tax Ready)</h3>
            <Button variant="outline" size="sm" icon={<Download className="w-4 h-4" />}>Download Report</Button>
          </div>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-emerald-50 rounded-xl p-4">
              <p className="text-sm font-medium text-emerald-700 mb-3">Income</p>
              <div className="space-y-2">
                {[
                  { label: 'Ticket Sales', value: 9775000 },
                  { label: 'F&B Sales', value: 3162500 },
                  { label: 'Merchandise', value: 987500 },
                  { label: 'Other Income', value: 475000 },
                ].map(item => (
                  <div key={item.label} className="flex justify-between text-sm">
                    <span className="text-emerald-800">{item.label}</span>
                    <span className="font-medium text-emerald-900">{formatCurrency(item.value)}</span>
                  </div>
                ))}
                <div className="flex justify-between text-sm font-bold border-t border-emerald-200 pt-2 mt-2">
                  <span className="text-emerald-900">Total Revenue</span>
                  <span className="text-emerald-700">{formatCurrency(totalRevenue)}</span>
                </div>
              </div>
            </div>

            <div className="bg-red-50 rounded-xl p-4">
              <p className="text-sm font-medium text-red-700 mb-3">Expenditure</p>
              <div className="space-y-2">
                {[
                  { label: 'Operating Costs', value: 7485000 },
                  { label: 'Staff Costs', value: 2100000 },
                  { label: 'Depreciation', value: 350000 },
                  { label: 'Admin Expenses', value: 225000 },
                ].map(item => (
                  <div key={item.label} className="flex justify-between text-sm">
                    <span className="text-red-800">{item.label}</span>
                    <span className="font-medium text-red-900">{formatCurrency(item.value)}</span>
                  </div>
                ))}
                <div className="flex justify-between text-sm font-bold border-t border-red-200 pt-2 mt-2">
                  <span className="text-red-900">Total Expenses</span>
                  <span className="text-red-700">{formatCurrency(totalExpenses)}</span>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 rounded-xl p-4">
              <p className="text-sm font-medium text-blue-700 mb-3">Tax Computation</p>
              <div className="space-y-2">
                {[
                  { label: 'Gross Profit', value: totalProfit },
                  { label: 'EBITDA', value: Math.round(totalProfit * 1.15) },
                  { label: 'Tax @ 25%', value: Math.round(totalProfit * 0.25) },
                  { label: 'GST Collected', value: 2160000 },
                ].map(item => (
                  <div key={item.label} className="flex justify-between text-sm">
                    <span className="text-blue-800">{item.label}</span>
                    <span className="font-medium text-blue-900">{formatCurrency(item.value)}</span>
                  </div>
                ))}
                <div className="flex justify-between text-sm font-bold border-t border-blue-200 pt-2 mt-2">
                  <span className="text-blue-900">Net Profit (after tax)</span>
                  <span className="text-blue-700">{formatCurrency(Math.round(totalProfit * 0.75))}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
