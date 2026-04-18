import React, { useEffect, useState } from 'react';
import { Plus, MonitorPlay, CreditCard as Edit2, Users } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input, Select } from '../../components/ui/Input';
import { supabase } from '../../lib/supabase';
import { Screen, Cinema } from '../../types';
import { getStatusColor, getScreenTypeBadge } from '../../lib/utils';

const screenTypeOptions = [
  { value: 'standard', label: 'Standard' },
  { value: 'imax', label: 'IMAX' },
  { value: '4dx', label: '4DX' },
  { value: 'dolby', label: 'Dolby Atmos' },
  { value: 'vip', label: 'VIP' },
];

const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'maintenance', label: 'Maintenance' },
];

const emptyForm = { cinema_id: '', name: '', screen_type: 'standard', total_rows: 10, seats_per_row: 15, status: 'active' };

export const ScreensPage: React.FC = () => {
  const [screens, setScreens] = useState<Screen[]>([]);
  const [cinemas, setCinemas] = useState<Cinema[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Screen | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [cinemaFilter, setCinemaFilter] = useState('all');

  const fetchData = async () => {
    setLoading(true);
    const [scrRes, cinRes] = await Promise.all([
      supabase.from('screens').select('*, cinema:cinemas(name, city)').order('cinema_id').order('name'),
      supabase.from('cinemas').select('id, name, city').eq('status', 'active'),
    ]);
    setScreens(scrRes.data || []);
    setCinemas(cinRes.data || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const filtered = cinemaFilter === 'all' ? screens : screens.filter(s => s.cinema_id === cinemaFilter);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setError(''); setModalOpen(true); };
  const openEdit = (s: Screen) => {
    setEditing(s);
    setForm({ cinema_id: s.cinema_id, name: s.name, screen_type: s.screen_type, total_rows: s.total_rows, seats_per_row: s.seats_per_row, status: s.status });
    setError(''); setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.cinema_id || !form.name) { setError('Cinema and screen name are required'); return; }
    setSaving(true); setError('');
    if (editing) {
      const { error } = await supabase.from('screens').update(form).eq('id', editing.id);
      if (error) { setError(error.message); setSaving(false); return; }
    } else {
      const { error } = await supabase.from('screens').insert(form);
      if (error) { setError(error.message); setSaving(false); return; }
    }
    setSaving(false); setModalOpen(false); fetchData();
  };

  const screenTypeLabel: Record<string, string> = { standard: 'Standard', imax: 'IMAX', '4dx': '4DX', dolby: 'Dolby Atmos', vip: 'VIP' };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 border-b border-slate-100">
          <div>
            <h3 className="font-semibold text-slate-900">Screen Management</h3>
            <p className="text-sm text-slate-500">{filtered.length} screens</p>
          </div>
          <div className="flex items-center gap-3">
            <select value={cinemaFilter} onChange={e => setCinemaFilter(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none">
              <option value="all">All Cinemas</option>
              {cinemas.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <Button onClick={openCreate} icon={<Plus className="w-4 h-4" />}>Add Screen</Button>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading screens...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 p-6">
            {filtered.map(screen => {
              const cinema = (screen as unknown as Record<string,unknown> & {cinema?: {name?: string; city?: string}}).cinema;
              return (
                <div key={screen.id} className="border border-slate-200 rounded-xl p-5 hover:shadow-sm transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                        <MonitorPlay className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-900 text-sm">{screen.name}</h4>
                        <p className="text-xs text-slate-400">{cinema?.name}, {cinema?.city}</p>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(screen.status)}`}>
                      {screen.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-slate-50 rounded-lg p-3 text-center">
                      <p className="text-lg font-bold text-slate-900">{screen.total_capacity}</p>
                      <p className="text-xs text-slate-500">Total Seats</p>
                    </div>
                    <div className="bg-slate-50 rounded-lg p-3 text-center">
                      <p className="text-lg font-bold text-slate-900">{screen.total_rows}</p>
                      <p className="text-xs text-slate-500">Rows</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium uppercase ${getScreenTypeBadge(screen.screen_type)}`}>
                      {screenTypeLabel[screen.screen_type]}
                    </span>
                    <Button variant="outline" size="sm" onClick={() => openEdit(screen)} icon={<Edit2 className="w-3.5 h-3.5" />}>Edit</Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Screen' : 'Add Screen'} size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} loading={saving}>{editing ? 'Save Changes' : 'Add Screen'}</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Select label="Cinema" value={form.cinema_id} onChange={e => setForm(f => ({ ...f, cinema_id: e.target.value }))} options={[{ value: '', label: 'Select Cinema' }, ...cinemas.map(c => ({ value: c.id, label: c.name }))]} required />
          <Input label="Screen Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Screen 1 - IMAX" required />
          <Select label="Screen Type" value={form.screen_type} onChange={e => setForm(f => ({ ...f, screen_type: e.target.value }))} options={screenTypeOptions} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Total Rows" value={form.total_rows} onChange={e => setForm(f => ({ ...f, total_rows: parseInt(e.target.value) || 1 }))} type="number" min={1} max={30} />
            <Input label="Seats per Row" value={form.seats_per_row} onChange={e => setForm(f => ({ ...f, seats_per_row: parseInt(e.target.value) || 1 }))} type="number" min={1} max={50} />
          </div>
          <div className="bg-blue-50 text-blue-700 rounded-xl p-3 text-sm">
            <Users className="w-4 h-4 inline mr-1" />
            Total capacity: <strong>{form.total_rows * form.seats_per_row}</strong> seats
          </div>
          <Select label="Status" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} options={statusOptions} />
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
      </Modal>
    </div>
  );
};
