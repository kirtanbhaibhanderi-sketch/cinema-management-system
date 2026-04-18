import React, { useEffect, useState } from 'react';
import {
  Building2, Film, Ticket, Users, TrendingUp, DollarSign,
  Activity, AlertTriangle, Clock, Star
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { StatCard, Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { supabase } from '../../lib/supabase';
import { formatCurrency, formatTime, getStatusColor } from '../../lib/utils';
import { Cinema, Movie, Show, InventoryItem } from '../../types';

const revenueData = [
  { month: 'Aug', revenue: 2850000, bookings: 1850 },
  { month: 'Sep', revenue: 3200000, bookings: 2100 },
  { month: 'Oct', revenue: 2950000, bookings: 1950 },
  { month: 'Nov', revenue: 3800000, bookings: 2450 },
  { month: 'Dec', revenue: 4200000, bookings: 2800 },
  { month: 'Jan', revenue: 3600000, bookings: 2350 },
  { month: 'Feb', revenue: 3900000, bookings: 2550 },
  { month: 'Mar', revenue: 4100000, bookings: 2700 },
  { month: 'Apr', revenue: 4500000, bookings: 2950 },
];

const occupancyData = [
  { name: 'Mumbai', occupancy: 78, color: '#3b82f6' },
  { name: 'Delhi', occupancy: 65, color: '#10b981' },
  { name: 'Bangalore', occupancy: 82, color: '#f59e0b' },
  { name: 'Chennai', occupancy: 45, color: '#ef4444' },
];

const revenueByType = [
  { name: 'Tickets', value: 68, color: '#3b82f6' },
  { name: 'F&B', value: 22, color: '#10b981' },
  { name: 'Merchandise', value: 7, color: '#f59e0b' },
  { name: 'Other', value: 3, color: '#8b5cf6' },
];

export const DashboardPage: React.FC = () => {
  const [cinemas, setCinemas] = useState<Cinema[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [shows, setShows] = useState<Show[]>([]);
  const [lowStock, setLowStock] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      const [cinemasRes, moviesRes, showsRes, inventoryRes] = await Promise.all([
        supabase.from('cinemas').select('*').limit(10),
        supabase.from('movies').select('*').eq('status', 'now_showing').limit(5),
        supabase.from('shows').select('*, movie:movies(title), screen:screens(name), cinema:cinemas(name)').gte('show_date', new Date().toISOString().split('T')[0]).limit(5).order('show_date').order('start_time'),
        supabase.from('inventory_items').select('*').filter('current_stock', 'lte', 'min_stock_level').limit(5),
      ]);
      setCinemas(cinemasRes.data || []);
      setMovies(moviesRes.data || []);
      setShows(showsRes.data || []);
      setLowStock(inventoryRes.data || []);
      setLoading(false);
    };
    fetchAll();
  }, []);

  const activeCinemas = cinemas.filter(c => c.status === 'active').length;
  const totalScreens = cinemas.reduce((s, c) => s + (c.total_screens || 0), 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Active Cinemas"
          value={activeCinemas}
          icon={<Building2 className="w-5 h-5" />}
          change="4 locations operational"
          changeType="neutral"
          color="bg-blue-50 text-blue-600"
          subtitle={`${totalScreens} total screens`}
        />
        <StatCard
          title="Now Showing"
          value={movies.length}
          icon={<Film className="w-5 h-5" />}
          change="+2 from last week"
          changeType="up"
          color="bg-emerald-50 text-emerald-600"
          subtitle="Active movies"
        />
        <StatCard
          title="Today's Revenue"
          value={formatCurrency(485000)}
          icon={<DollarSign className="w-5 h-5" />}
          change="+12.4% vs yesterday"
          changeType="up"
          color="bg-amber-50 text-amber-600"
          subtitle="All cinemas combined"
        />
        <StatCard
          title="Today's Bookings"
          value="1,248"
          icon={<Ticket className="w-5 h-5" />}
          change="+8.2% vs yesterday"
          changeType="up"
          color="bg-rose-50 text-rose-600"
          subtitle="Online + Counter"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2" padding={false}>
          <div className="p-6 pb-2">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-slate-900">Revenue Overview</h3>
                <p className="text-sm text-slate-500">Monthly revenue across all cinemas</p>
              </div>
              <Badge variant="success">+14.2% YoY</Badge>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={revenueData} margin={{ top: 10, right: 24, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v / 100000).toFixed(0)}L`} />
              <Tooltip
                formatter={(v: number) => [formatCurrency(v), 'Revenue']}
                contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: 13 }}
              />
              <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2.5} fill="url(#colorRevenue)" dot={false} activeDot={{ r: 5 }} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card padding={false}>
          <div className="p-6 pb-2">
            <h3 className="font-semibold text-slate-900">Revenue by Category</h3>
            <p className="text-sm text-slate-500">This month's breakdown</p>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={revenueByType} cx="50%" cy="50%" innerRadius={55} outerRadius={75} paddingAngle={3} dataKey="value">
                {revenueByType.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => [`${v}%`, '']} contentStyle={{ borderRadius: 12, border: 'none', fontSize: 13 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="px-6 pb-6 space-y-2">
            {revenueByType.map(item => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-sm text-slate-600">{item.name}</span>
                </div>
                <span className="text-sm font-semibold text-slate-900">{item.value}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card padding={false}>
          <div className="p-6 pb-4">
            <h3 className="font-semibold text-slate-900">Occupancy by Cinema</h3>
            <p className="text-sm text-slate-500">Average seat occupancy rate</p>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={occupancyData} margin={{ top: 0, right: 24, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} domain={[0, 100]} />
              <Tooltip
                formatter={(v: number) => [`${v}%`, 'Occupancy']}
                contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: 13 }}
              />
              <Bar dataKey="occupancy" radius={[6, 6, 0, 0]}>
                {occupancyData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <div className="space-y-4">
          <Card padding={false}>
            <div className="p-5 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-500" />
                  Upcoming Shows
                </h3>
              </div>
            </div>
            <div className="divide-y divide-slate-100">
              {loading ? (
                <div className="p-6 text-center text-slate-400 text-sm">Loading shows...</div>
              ) : shows.length === 0 ? (
                <div className="p-6 text-center text-slate-400 text-sm">No upcoming shows</div>
              ) : (
                shows.slice(0, 4).map(show => (
                  <div key={show.id} className="flex items-center justify-between px-5 py-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{(show as unknown as Record<string,unknown> & {movie?: {title?: string}}).movie?.title}</p>
                      <p className="text-xs text-slate-400">{(show as unknown as Record<string,unknown> & {cinema?: {name?: string}}).cinema?.name} &bull; {formatTime(show.start_time)}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(show.status)}`}>
                      {show.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </Card>

          {lowStock.length > 0 && (
            <Card padding={false}>
              <div className="p-5 border-b border-slate-100">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  Low Stock Alerts
                </h3>
              </div>
              <div className="divide-y divide-slate-100">
                {lowStock.map(item => (
                  <div key={item.id} className="flex items-center justify-between px-5 py-3">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-400 capitalize">{item.category}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-red-600">{item.current_stock} {item.unit}</p>
                      <p className="text-xs text-slate-400">Min: {item.min_stock_level}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Staff', value: '0', sub: 'Across all cinemas', icon: <Users className="w-4 h-4" />, color: 'text-blue-500' },
          { label: 'Avg Ticket Price', value: '₹220', sub: 'All seat types', icon: <Ticket className="w-4 h-4" />, color: 'text-emerald-500' },
          { label: 'Monthly Growth', value: '+14.2%', sub: 'Revenue increase', icon: <TrendingUp className="w-4 h-4" />, color: 'text-amber-500' },
          { label: 'Avg IMDB', value: '7.8', sub: 'Now showing movies', icon: <Star className="w-4 h-4" />, color: 'text-rose-500' },
        ].map(stat => (
          <Card key={stat.label} className="flex items-center gap-4">
            <div className={`p-2 rounded-lg bg-slate-100 ${stat.color}`}>{stat.icon}</div>
            <div>
              <p className="text-sm text-slate-500">{stat.label}</p>
              <p className="text-xl font-bold text-slate-900">{stat.value}</p>
              <p className="text-xs text-slate-400">{stat.sub}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card padding={false}>
          <div className="p-5 border-b border-slate-100">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2">
              <Film className="w-4 h-4 text-blue-500" />
              Now Showing
            </h3>
          </div>
          <div className="divide-y divide-slate-100">
            {movies.map(movie => (
              <div key={movie.id} className="flex items-center gap-4 px-5 py-3">
                <img
                  src={movie.poster_url || 'https://images.pexels.com/photos/2774556/pexels-photo-2774556.jpeg?w=60'}
                  alt={movie.title}
                  className="w-10 h-14 object-cover rounded-lg flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{movie.title}</p>
                  <p className="text-xs text-slate-400">{movie.language} &bull; {movie.rating} &bull; {movie.duration_minutes}min</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    <span className="text-xs text-slate-600">{movie.imdb_score}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {movie.genre.slice(0, 1).map(g => (
                    <span key={g} className="text-xs px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full">{g}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card padding={false}>
          <div className="p-5 border-b border-slate-100">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-500" />
              Cinema Performance
            </h3>
          </div>
          <div className="divide-y divide-slate-100">
            {cinemas.map((cinema, i) => (
              <div key={cinema.id} className="flex items-center gap-4 px-5 py-3">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-blue-600 font-bold text-xs">{i + 1}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{cinema.name}</p>
                  <p className="text-xs text-slate-400">{cinema.city} &bull; {cinema.total_screens} screens</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-900">
                    {formatCurrency([485000, 320000, 580000, 180000][i] || 0)}
                  </p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(cinema.status)}`}>
                    {cinema.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
