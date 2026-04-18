import React, { useEffect, useState } from 'react';
import { Plus, Check, X, Clock } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Select, Input } from '../../components/ui/Input';
import { supabase } from '../../lib/supabase';
import { Attendance, Staff, Cinema } from '../../types';
import { getStatusColor, formatDate } from '../../lib/utils';

const statusOptions = [
  { value: 'present', label: 'Present' },
  { value: 'absent', label: 'Absent' },
  { value: 'half_day', label: 'Half Day' },
  { value: 'leave', label: 'On Leave' },
  { value: 'holiday', label: 'Holiday' },
];

export const AttendancePage: React.FC = () => {
  const [records, setRecords] = useState<Attendance[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [cinemas, setCinemas] = useState<Cinema[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);
  const [cinemaFilter, setCinemaFilter] = useState('all');
  const [form, setForm] = useState({ staff_id: '', cinema_id: '', date: new Date().toISOString().split('T')[0], check_in: '09:00', check_out: '18:00', status: 'present', notes: '' });
  const [error, setError] = useState('');

  const fetchData = async () => {
    setLoading(true);
    const [attRes, staffRes, cinRes] = await Promise.all([
      supabase.from('attendance').select('*, staff:staff(full_name, employee_id, role)').order('date', { ascending: false }).order('created_at', { ascending: false }).limit(200),
      supabase.from('staff').select('id, full_name, employee_id, cinema_id, role').eq('status', 'active'),
      supabase.from('cinemas').select('id, name'),
    ]);
    setRecords(attRes.data || []);
    setStaff(staffRes.data || []);
    setCinemas(cinRes.data || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const filtered = records.filter(r => {
    const matchDate = !dateFilter || r.date === dateFilter;
    const matchCinema = cinemaFilter === 'all' || r.cinema_id === cinemaFilter;
    return matchDate && matchCinema;
  });

  const stats = {
    present: filtered.filter(r => r.status === 'present').length,
    absent: filtered.filter(r => r.status === 'absent').length,
    leave: filtered.filter(r => r.status === 'leave' || r.status === 'half_day').length,
  };

  const handleSave = async () => {
    if (!form.staff_id || !form.cinema_id) { setError('Staff and cinema are required'); return; }
    setSaving(true);
    setError('');
    const { error } = await supabase.from('attendance').upsert({
      ...form,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'staff_id,date' });
    if (error) { setError(error.message); setSaving(false); return; }
    setSaving(false);
    setModalOpen(false);
    fetchData();
  };

  const filteredStaff = form.cinema_id ? staff.filter(s => s.cinema_id === form.cinema_id) : staff;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Present', value: stats.present, color: 'bg-emerald-50 text-emerald-700' },
          { label: 'Absent', value: stats.absent, color: 'bg-red-50 text-red-700' },
          { label: 'On Leave', value: stats.leave, color: 'bg-amber-50 text-amber-700' },
          { label: 'Total Records', value: filtered.length, color: 'bg-blue-50 text-blue-700' },
        ].map(s => (
          <div key={s.label} className={`${s.color} rounded-xl p-4`}>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-sm font-medium opacity-80">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 border-b border-slate-100">
          <h3 className="font-semibold text-slate-900">Attendance Records</h3>
          <div className="flex flex-wrap items-center gap-3">
            <Input value={dateFilter} onChange={e => setDateFilter(e.target.value)} type="date" />
            <select value={cinemaFilter} onChange={e => setCinemaFilter(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none">
              <option value="all">All Cinemas</option>
              {cinemas.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <Button onClick={() => { setForm(f => ({ ...f, date: dateFilter })); setError(''); setModalOpen(true); }} icon={<Plus className="w-4 h-4" />}>Mark Attendance</Button>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading attendance...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  {['Employee', 'Date', 'Check In', 'Check Out', 'Status', 'Notes'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(record => {
                  const s = (record as unknown as Record<string,unknown> & {staff?: {full_name?: string; employee_id?: string; role?: string}}).staff;
                  return (
                    <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4">
                        <p className="text-sm font-medium text-slate-900">{s?.full_name}</p>
                        <p className="text-xs text-slate-400 font-mono">{s?.employee_id} &bull; <span className="capitalize">{s?.role}</span></p>
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-700">{formatDate(record.date)}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1 text-sm text-slate-700">
                          <Clock className="w-3.5 h-3.5 text-emerald-500" />
                          {record.check_in || '—'}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1 text-sm text-slate-700">
                          <Clock className="w-3.5 h-3.5 text-red-400" />
                          {record.check_out || '—'}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${getStatusColor(record.status)}`}>
                          {record.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-500">{record.notes || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Mark Attendance" size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} loading={saving}>Save</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Select label="Cinema" value={form.cinema_id} onChange={e => setForm(f => ({ ...f, cinema_id: e.target.value, staff_id: '' }))} options={[{ value: '', label: 'Select Cinema' }, ...cinemas.map(c => ({ value: c.id, label: c.name }))]} required />
          <Select label="Staff Member" value={form.staff_id} onChange={e => setForm(f => ({ ...f, staff_id: e.target.value }))} options={[{ value: '', label: 'Select Staff' }, ...filteredStaff.map(s => ({ value: s.id, label: `${s.full_name} (${s.employee_id})` }))]} required />
          <Input label="Date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} type="date" required />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Check In" value={form.check_in} onChange={e => setForm(f => ({ ...f, check_in: e.target.value }))} type="time" />
            <Input label="Check Out" value={form.check_out} onChange={e => setForm(f => ({ ...f, check_out: e.target.value }))} type="time" />
          </div>
          <Select label="Status" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} options={statusOptions} />
          <Input label="Notes" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Optional notes..." />
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
      </Modal>
    </div>
  );
};
