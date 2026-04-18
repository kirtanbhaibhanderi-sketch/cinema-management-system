import React, { useEffect, useState } from 'react';
import { Plus, Calendar, Clock, Film, MonitorPlay, CreditCard as Edit2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input, Select } from '../../components/ui/Input';
import { supabase } from '../../lib/supabase';
import { Show, Movie, Screen, Cinema } from '../../types';
import { formatDate, formatTime, getStatusColor, formatCurrency } from '../../lib/utils';

const statusOptions = [
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const emptyForm = {
  movie_id: '',
  screen_id: '',
  cinema_id: '',
  show_date: new Date().toISOString().split('T')[0],
  start_time: '10:00',
  end_time: '13:00',
  base_price: 150,
  premium_price: 250,
  vip_price: 400,
  status: 'scheduled',
};

export const ShowsPage: React.FC = () => {
  const [shows, setShows] = useState<Show[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [screens, setScreens] = useState<Screen[]>([]);
  const [cinemas, setCinemas] = useState<Cinema[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Show | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);
  const [cinemaFilter, setCinemaFilter] = useState('all');

  const fetchAll = async () => {
    setLoading(true);
    const [showsRes, moviesRes, screensRes, cinemasRes] = await Promise.all([
      supabase.from('shows').select('*, movie:movies(title,duration_minutes,poster_url), screen:screens(name,screen_type), cinema:cinemas(name,city)').order('show_date').order('start_time'),
      supabase.from('movies').select('id,title,duration_minutes').neq('status', 'ended'),
      supabase.from('screens').select('*, cinema:cinemas(name)').eq('status', 'active'),
      supabase.from('cinemas').select('id,name').eq('status', 'active'),
    ]);
    setShows(showsRes.data || []);
    setMovies(moviesRes.data || []);
    setScreens(screensRes.data || []);
    setCinemas(cinemasRes.data || []);
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const filteredShows = shows.filter(s => {
    if (dateFilter && s.show_date !== dateFilter) return false;
    if (cinemaFilter !== 'all' && s.cinema_id !== cinemaFilter) return false;
    return true;
  });

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (show: Show) => {
    setEditing(show);
    setForm({
      movie_id: show.movie_id,
      screen_id: show.screen_id,
      cinema_id: show.cinema_id,
      show_date: show.show_date,
      start_time: show.start_time,
      end_time: show.end_time,
      base_price: show.base_price,
      premium_price: show.premium_price,
      vip_price: show.vip_price,
      status: show.status,
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.movie_id || !form.screen_id || !form.cinema_id) { setError('Movie, screen, and cinema are required'); return; }
    setSaving(true);
    setError('');
    if (editing) {
      const { error } = await supabase.from('shows').update(form).eq('id', editing.id);
      if (error) { setError(error.message); setSaving(false); return; }
    } else {
      const screen = screens.find(s => s.id === form.screen_id);
      const { error } = await supabase.from('shows').insert({
        ...form,
        available_seats: screen?.total_capacity || 0,
        booked_seats: 0,
      });
      if (error) { setError(error.message); setSaving(false); return; }
    }
    setSaving(false);
    setModalOpen(false);
    fetchAll();
  };

  const filteredScreens = form.cinema_id ? screens.filter(s => s.cinema_id === form.cinema_id) : screens;

  const screenTypeIcon = (type: string) => {
    const icons: Record<string, string> = { imax: 'IMAX', '4dx': '4DX', dolby: 'DOLBY', vip: 'VIP', standard: 'STD' };
    return icons[type] || 'STD';
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 border-b border-slate-100">
          <div>
            <h3 className="font-semibold text-slate-900">Show Schedule</h3>
            <p className="text-sm text-slate-500">{filteredShows.length} shows found</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Input value={dateFilter} onChange={e => setDateFilter(e.target.value)} type="date" />
            <select value={cinemaFilter} onChange={e => setCinemaFilter(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none">
              <option value="all">All Cinemas</option>
              {cinemas.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <Button onClick={openCreate} icon={<Plus className="w-4 h-4" />}>Add Show</Button>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading shows...</div>
        ) : filteredShows.length === 0 ? (
          <div className="p-12 text-center">
            <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">No shows found for selected filters</p>
            <Button onClick={openCreate} className="mt-4" icon={<Plus className="w-4 h-4" />}>Schedule a Show</Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  {['Movie', 'Cinema / Screen', 'Date & Time', 'Pricing', 'Seats', 'Status', ''].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredShows.map(show => {
                  const movie = (show as unknown as Record<string,unknown> & {movie?: {title?: string; poster_url?: string}}).movie;
                  const screen = (show as unknown as Record<string,unknown> & {screen?: {name?: string; screen_type?: string}}).screen;
                  const cinema = (show as unknown as Record<string,unknown> & {cinema?: {name?: string; city?: string}}).cinema;
                  return (
                    <tr key={show.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-14 bg-slate-200 rounded-lg overflow-hidden flex-shrink-0">
                            {movie?.poster_url && <img src={movie.poster_url as string} alt="" className="w-full h-full object-cover" />}
                          </div>
                          <span className="text-sm font-medium text-slate-900 line-clamp-2 max-w-32">{movie?.title}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-sm font-medium text-slate-900">{cinema?.name}</p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-xs bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">
                            {screenTypeIcon(screen?.screen_type || 'standard')}
                          </span>
                          <span className="text-xs text-slate-500">{screen?.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1 text-sm text-slate-900">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {formatDate(show.show_date)}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                          <Clock className="w-3.5 h-3.5" />
                          {formatTime(show.start_time)} – {formatTime(show.end_time)}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="space-y-0.5">
                          <p className="text-xs text-slate-500">Std: <span className="text-slate-800 font-medium">{formatCurrency(show.base_price)}</span></p>
                          <p className="text-xs text-slate-500">Prem: <span className="text-slate-800 font-medium">{formatCurrency(show.premium_price)}</span></p>
                          <p className="text-xs text-slate-500">VIP: <span className="text-slate-800 font-medium">{formatCurrency(show.vip_price)}</span></p>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-sm">
                          <span className="font-medium text-slate-900">{show.booked_seats}</span>
                          <span className="text-slate-400">/{show.available_seats}</span>
                        </div>
                        <div className="w-24 h-1.5 bg-slate-100 rounded-full mt-1">
                          <div
                            className="h-1.5 bg-blue-500 rounded-full"
                            style={{ width: `${show.available_seats > 0 ? (show.booked_seats / show.available_seats) * 100 : 0}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${getStatusColor(show.status)}`}>
                          {show.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <button onClick={() => openEdit(show)} className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors">
                          <Edit2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Show' : 'Schedule Show'} size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} loading={saving}>{editing ? 'Save Changes' : 'Schedule Show'}</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Select
            label="Cinema"
            value={form.cinema_id}
            onChange={e => setForm(f => ({ ...f, cinema_id: e.target.value, screen_id: '' }))}
            options={[{ value: '', label: 'Select Cinema' }, ...cinemas.map(c => ({ value: c.id, label: c.name }))]}
            required
          />
          <Select
            label="Screen"
            value={form.screen_id}
            onChange={e => setForm(f => ({ ...f, screen_id: e.target.value }))}
            options={[{ value: '', label: 'Select Screen' }, ...filteredScreens.map(s => ({ value: s.id, label: `${s.name} (Cap: ${s.total_capacity})` }))]}
            required
          />
          <Select
            label="Movie"
            value={form.movie_id}
            onChange={e => setForm(f => ({ ...f, movie_id: e.target.value }))}
            options={[{ value: '', label: 'Select Movie' }, ...movies.map(m => ({ value: m.id, label: m.title }))]}
            required
          />
          <div className="grid grid-cols-3 gap-3">
            <Input label="Show Date" value={form.show_date} onChange={e => setForm(f => ({ ...f, show_date: e.target.value }))} type="date" required />
            <Input label="Start Time" value={form.start_time} onChange={e => setForm(f => ({ ...f, start_time: e.target.value }))} type="time" required />
            <Input label="End Time" value={form.end_time} onChange={e => setForm(f => ({ ...f, end_time: e.target.value }))} type="time" required />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Input label="Standard Price (₹)" value={form.base_price} onChange={e => setForm(f => ({ ...f, base_price: parseFloat(e.target.value) || 0 }))} type="number" min={0} />
            <Input label="Premium Price (₹)" value={form.premium_price} onChange={e => setForm(f => ({ ...f, premium_price: parseFloat(e.target.value) || 0 }))} type="number" min={0} />
            <Input label="VIP Price (₹)" value={form.vip_price} onChange={e => setForm(f => ({ ...f, vip_price: parseFloat(e.target.value) || 0 }))} type="number" min={0} />
          </div>
          <Select label="Status" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} options={statusOptions} />
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
      </Modal>
    </div>
  );
};
