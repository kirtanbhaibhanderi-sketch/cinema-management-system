import React, { useEffect, useState } from 'react';
import { Plus, MapPin, Phone, Mail, Building2, CreditCard as Edit2, Trash2, MonitorPlay } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { supabase } from '../../lib/supabase';
import { Cinema } from '../../types';
import { getStatusColor } from '../../lib/utils';

const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'maintenance', label: 'Maintenance' },
];

const emptyForm = {
  name: '',
  address: '',
  city: '',
  state: '',
  country: 'India',
  phone: '',
  email: '',
  total_screens: 1,
  status: 'active',
  image_url: '',
};

export const CinemasPage: React.FC = () => {
  const [cinemas, setCinemas] = useState<Cinema[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Cinema | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const fetchCinemas = async () => {
    setLoading(true);
    const { data } = await supabase.from('cinemas').select('*').order('created_at');
    setCinemas(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchCinemas(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (cinema: Cinema) => {
    setEditing(cinema);
    setForm({
      name: cinema.name,
      address: cinema.address,
      city: cinema.city,
      state: cinema.state,
      country: cinema.country,
      phone: cinema.phone,
      email: cinema.email,
      total_screens: cinema.total_screens,
      status: cinema.status,
      image_url: cinema.image_url,
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.city) { setError('Name and city are required'); return; }
    setSaving(true);
    setError('');
    if (editing) {
      const { error } = await supabase.from('cinemas').update({ ...form, updated_at: new Date().toISOString() }).eq('id', editing.id);
      if (error) { setError(error.message); setSaving(false); return; }
    } else {
      const { error } = await supabase.from('cinemas').insert(form);
      if (error) { setError(error.message); setSaving(false); return; }
    }
    setSaving(false);
    setModalOpen(false);
    fetchCinemas();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await supabase.from('cinemas').update({ status: 'inactive' }).eq('id', deleteId);
    setDeleteId(null);
    fetchCinemas();
  };

  const stats = {
    total: cinemas.length,
    active: cinemas.filter(c => c.status === 'active').length,
    screens: cinemas.reduce((s, c) => s + c.total_screens, 0),
    maintenance: cinemas.filter(c => c.status === 'maintenance').length,
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Cinemas', value: stats.total, color: 'bg-blue-50 text-blue-600' },
          { label: 'Active', value: stats.active, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Total Screens', value: stats.screens, color: 'bg-amber-50 text-amber-600' },
          { label: 'Maintenance', value: stats.maintenance, color: 'bg-red-50 text-red-600' },
        ].map(s => (
          <div key={s.label} className={`${s.color} rounded-xl p-4`}>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-sm font-medium opacity-80">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div>
            <h3 className="font-semibold text-slate-900">All Cinema Locations</h3>
            <p className="text-sm text-slate-500">{cinemas.length} properties managed</p>
          </div>
          <Button onClick={openCreate} icon={<Plus className="w-4 h-4" />}>Add Cinema</Button>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading cinemas...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-6 p-6">
            {cinemas.map(cinema => (
              <div key={cinema.id} className="border border-slate-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow">
                <div className="relative h-40">
                  <img
                    src={cinema.image_url || 'https://images.pexels.com/photos/436413/pexels-photo-436413.jpeg?w=800'}
                    alt={cinema.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                    <h4 className="text-white font-semibold text-lg leading-tight">{cinema.name}</h4>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${getStatusColor(cinema.status)}`}>
                      {cinema.status}
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-3">
                  <div className="flex items-start gap-2 text-slate-600">
                    <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-slate-400" />
                    <span className="text-sm">{cinema.address}, {cinema.city}, {cinema.state}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Phone className="w-4 h-4 text-slate-400" />
                      <span className="text-sm">{cinema.phone || '—'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <MonitorPlay className="w-4 h-4 text-slate-400" />
                      <span className="text-sm">{cinema.total_screens} screens</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Mail className="w-4 h-4 text-slate-400" />
                    <span className="text-sm">{cinema.email || '—'}</span>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    <Button variant="outline" size="sm" onClick={() => openEdit(cinema)} icon={<Edit2 className="w-3.5 h-3.5" />} className="flex-1">Edit</Button>
                    <Button variant="ghost" size="sm" onClick={() => setDeleteId(cinema.id)} icon={<Trash2 className="w-3.5 h-3.5 text-red-400" />} className="text-red-400 hover:bg-red-50">Deactivate</Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Cinema' : 'Add New Cinema'}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} loading={saving}>{editing ? 'Save Changes' : 'Add Cinema'}</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Cinema Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="CineMax Mumbai" required />
          <Textarea label="Address" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder="Full address" />
          <div className="grid grid-cols-2 gap-3">
            <Input label="City" value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} required />
            <Input label="State" value={form.state} onChange={e => setForm(f => ({ ...f, state: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} type="tel" />
            <Input label="Email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} type="email" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Total Screens" value={form.total_screens} onChange={e => setForm(f => ({ ...f, total_screens: parseInt(e.target.value) || 1 }))} type="number" min={1} />
            <Select label="Status" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} options={statusOptions} />
          </div>
          <Input label="Image URL" value={form.image_url} onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))} placeholder="https://..." helper="Pexels image URL for cinema photo" />
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
      </Modal>

      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Deactivate Cinema" size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete}>Deactivate</Button>
          </>
        }
      >
        <p className="text-slate-600">Are you sure you want to deactivate this cinema? This will mark it as inactive.</p>
      </Modal>
    </div>
  );
};
