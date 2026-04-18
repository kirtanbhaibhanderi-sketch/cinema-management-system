import React, { useState } from 'react';
import { BarChart3, TrendingUp, Download, Calendar, Filter } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell
} from 'recharts';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { formatCurrency } from '../../lib/utils';

const monthlyRevenue = [
  { month: 'Jan', tickets: 1850000, fnb: 520000, merch: 85000 },
  { month: 'Feb', tickets: 2100000, fnb: 620000, merch: 95000 },
  { month: 'Mar', tickets: 2350000, fnb: 680000, merch: 110000 },
  { month: 'Apr', tickets: 2800000, fnb: 750000, merch: 130000 },
  { month: 'May', tickets: 2600000, fnb: 720000, merch: 105000 },
  { month: 'Jun', tickets: 3100000, fnb: 820000, merch: 145000 },
  { month: 'Jul', tickets: 3400000, fnb: 900000, merch: 160000 },
  { month: 'Aug', tickets: 2900000, fnb: 780000, merch: 125000 },
  { month: 'Sep', tickets: 3200000, fnb: 850000, merch: 140000 },
];

const weeklyBookings = [
  { day: 'Mon', bookings: 280, revenue: 62000 },
  { day: 'Tue', bookings: 190, revenue: 42000 },
  { day: 'Wed', bookings: 230, revenue: 51000 },
  { day: 'Thu', bookings: 260, revenue: 57000 },
  { day: 'Fri', bookings: 480, revenue: 108000 },
  { day: 'Sat', bookings: 650, revenue: 145000 },
  { day: 'Sun', bookings: 590, revenue: 132000 },
];

const cinemaPerformance = [
  { name: 'Mumbai', revenue: 4200000, bookings: 8500, occupancy: 78 },
  { name: 'Delhi', revenue: 3600000, bookings: 7200, occupancy: 65 },
  { name: 'Bangalore', revenue: 4800000, bookings: 9200, occupancy: 82 },
  { name: 'Chennai', revenue: 1800000, bookings: 3600, occupancy: 45 },
];

const genreRevenue = [
  { name: 'Action', value: 35, color: '#3b82f6' },
  { name: 'Drama', value: 20, color: '#10b981' },
  { name: 'Comedy', value: 18, color: '#f59e0b' },
  { name: 'Sci-Fi', value: 15, color: '#6366f1' },
  { name: 'Horror', value: 7, color: '#ef4444' },
  { name: 'Other', value: 5, color: '#94a3b8' },
];

const topMovies = [
  { title: 'Interstellar Odyssey', bookings: 4200, revenue: 924000, occupancy: '84%' },
  { title: 'Rang De Sapne', bookings: 3800, revenue: 760000, occupancy: '76%' },
  { title: 'The Dark Horizon', bookings: 3500, revenue: 875000, occupancy: '70%' },
  { title: 'Laughter Express', bookings: 2900, revenue: 522000, occupancy: '58%' },
  { title: 'Neon Samurai', bookings: 2100, revenue: 630000, occupancy: '42%' },
];

export const ReportsPage: React.FC = () => {
  const [period, setPeriod] = useState<'week' | 'month' | 'quarter' | 'year'>('month');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div />
        <div className="flex items-center gap-3">
          <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
            {(['week', 'month', 'quarter', 'year'] as const).map(p => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition-all ${period === p ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                {p}
              </button>
            ))}
          </div>
          <Button variant="outline" icon={<Download className="w-4 h-4" />}>Export</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Revenue', value: formatCurrency(14400000), change: '+18.4%', up: true },
          { label: 'Total Bookings', value: '28,500', change: '+12.1%', up: true },
          { label: 'Avg Ticket Value', value: '₹505', change: '+5.8%', up: true },
          { label: 'Avg Occupancy', value: '67.5%', change: '-2.3%', up: false },
        ].map(s => (
          <Card key={s.label} className="text-center">
            <p className="text-2xl font-bold text-slate-900">{s.value}</p>
            <p className="text-sm text-slate-500 mt-1">{s.label}</p>
            <p className={`text-xs font-medium mt-1 ${s.up ? 'text-emerald-600' : 'text-red-500'}`}>
              {s.up ? '↑' : '↓'} {s.change} vs prev period
            </p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2" padding={false}>
          <div className="p-6 pb-2">
            <h3 className="font-semibold text-slate-900">Monthly Revenue Breakdown</h3>
            <p className="text-sm text-slate-500">Tickets, F&B, and Merchandise</p>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={monthlyRevenue} margin={{ top: 10, right: 24, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v / 100000).toFixed(0)}L`} />
              <Tooltip formatter={(v: number) => [formatCurrency(v), '']} contentStyle={{ borderRadius: 12, border: 'none', fontSize: 13 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="tickets" name="Tickets" fill="#3b82f6" radius={[4, 4, 0, 0]} stackId="a" />
              <Bar dataKey="fnb" name="F&B" fill="#10b981" radius={[0, 0, 0, 0]} stackId="a" />
              <Bar dataKey="merch" name="Merchandise" fill="#f59e0b" radius={[4, 4, 0, 0]} stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card padding={false}>
          <div className="p-6 pb-2">
            <h3 className="font-semibold text-slate-900">Revenue by Genre</h3>
            <p className="text-sm text-slate-500">This period</p>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={genreRevenue} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={3} dataKey="value">
                {genreRevenue.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip formatter={(v: number) => [`${v}%`, '']} contentStyle={{ borderRadius: 12, border: 'none', fontSize: 13 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="px-6 pb-6 space-y-2">
            {genreRevenue.map(g => (
              <div key={g.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: g.color }} />
                  <span className="text-sm text-slate-600">{g.name}</span>
                </div>
                <span className="text-sm font-semibold">{g.value}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card padding={false}>
        <div className="p-6 pb-2">
          <h3 className="font-semibold text-slate-900">Weekly Booking Pattern</h3>
          <p className="text-sm text-slate-500">Bookings and revenue by day of week</p>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={weeklyBookings} margin={{ top: 10, right: 24, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="left" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`} />
            <Tooltip contentStyle={{ borderRadius: 12, border: 'none', fontSize: 13 }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Line yAxisId="left" type="monotone" dataKey="bookings" name="Bookings" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
            <Line yAxisId="right" type="monotone" dataKey="revenue" name="Revenue (₹)" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card padding={false}>
          <div className="p-6 border-b border-slate-100">
            <h3 className="font-semibold text-slate-900">Cinema Performance</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  {['Cinema', 'Revenue', 'Bookings', 'Occupancy'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cinemaPerformance.map((cinema, i) => (
                  <tr key={cinema.name} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center text-xs font-bold">{i + 1}</span>
                        <span className="text-sm font-medium text-slate-900">{cinema.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm font-semibold text-slate-900">{formatCurrency(cinema.revenue)}</td>
                    <td className="py-3 px-4 text-sm text-slate-700">{cinema.bookings.toLocaleString()}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-slate-100 rounded-full">
                          <div className={`h-1.5 rounded-full ${cinema.occupancy >= 70 ? 'bg-emerald-500' : cinema.occupancy >= 50 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${cinema.occupancy}%` }} />
                        </div>
                        <span className="text-sm font-medium text-slate-700">{cinema.occupancy}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card padding={false}>
          <div className="p-6 border-b border-slate-100">
            <h3 className="font-semibold text-slate-900">Top Performing Movies</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {topMovies.map((movie, i) => (
              <div key={movie.title} className="flex items-center gap-4 px-6 py-3">
                <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-amber-100 text-amber-700' : i === 1 ? 'bg-slate-100 text-slate-600' : i === 2 ? 'bg-orange-100 text-orange-600' : 'bg-slate-50 text-slate-500'}`}>
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{movie.title}</p>
                  <p className="text-xs text-slate-400">{movie.bookings.toLocaleString()} bookings</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-900">{formatCurrency(movie.revenue)}</p>
                  <p className="text-xs text-emerald-600">{movie.occupancy} occupancy</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
