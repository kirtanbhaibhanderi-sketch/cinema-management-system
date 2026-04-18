import React, { useEffect, useState } from 'react';
import { Plus, DollarSign, Check } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input, Select } from '../../components/ui/Input';
import { supabase } from '../../lib/supabase';
import { Payroll, Staff, Cinema } from '../../types';
import { formatCurrency, getStatusColor, getMonthName } from '../../lib/utils';

const monthOptions = Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: getMonthName(i + 1) }));
const currentYear = new Date().getFullYear();
const yearOptions = [currentYear - 1, currentYear, currentYear + 1].map(y => ({ value: String(y), label: String(y) }));

export const PayrollPage: React.FC = () => {
  const [records, setRecords] = useState<Payroll[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [cinemas, setCinemas] = useState<Cinema[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [cinemaFilter, setCinemaFilter] = useState('all');
  const [monthFilter, setMonthFilter] = useState(String(new Date().getMonth() + 1));
  const [yearFilter, setYearFilter] = useState(String(currentYear));
  const [form, setForm] = useState({ staff_id: '', cinema_id: '', month: String(new Date().getMonth() + 1), year: String(currentYear), basic_salary: 0, allowances: 0, deductions: 0, notes: '' });
  const [error, setError] = useState('');

  const fetchData = async () => {
    setLoading(true);
    const [payRes, staffRes, cinRes] = await Promise.all([
      supabase.from('payroll').select('*, staff:staff(full_name, employee_id, role, salary)').order('year', { ascending: false }).order('month', { ascending: false }),
      supabase.from('staff').select('id, full_name, employee_id, cinema_id, salary, role').eq('status', 'active'),
      supabase.from('cinemas').select('id, name'),
    ]);
    setRecords(payRes.data || []);
    setStaff(staffRes.data || []);
    setCinemas(cinRes.data || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const filtered = records.filter(r => {
    const matchCinema = cinemaFilter === 'all' || r.cinema_id === cinemaFilter;
    const matchMonth = r.month === parseInt(monthFilter);
    const matchYear = r.year === parseInt(yearFilter);
    return matchCinema && matchMonth && matchYear;
  });

  const totalPayroll = filtered.reduce((s, r) => s + r.net_salary, 0);

  const handleSave = async () => {
    if (!form.staff_id || !form.cinema_id) { setError('Staff and cinema are required'); return; }
    setSaving(true);
    setError('');
    const { error } = await supabase.from('payroll').insert({
      ...form,
      month: parseInt(form.month),
      year: parseInt(form.year),
      basic_salary: form.basic_salary,
      allowances: form.allowances,
      deductions: form.deductions,
    });
    if (error) { setError(error.message); setSaving(false); return; }
    setSaving(false);
    setModalOpen(false);
    fetchData();
  };

  const markPaid = async (id: string) => {
    await supabase.from('payroll').update({ status: 'paid', paid_at: new Date().toISOString() }).eq('id', id);
    fetchData();
  };

  const filteredStaff = form.cinema_id ? staff.filter(s => s.cinema_id === form.cinema_id) : staff;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Payroll', value: formatCurrency(totalPayroll), color: 'bg-blue-50 text-blue-700' },
          { label: 'Paid', value: filtered.filter(r => r.status === 'paid').length, color: 'bg-emerald-50 text-emerald-700' },
          { label: 'Pending', value: filtered.filter(r => r.status === 'pending').length, color: 'bg-amber-50 text-amber-700' },
          { label: 'Records', value: filtered.length, color: 'bg-slate-50 text-slate-700' },
        ].map(s => (
          <div key={s.label} className={`${s.color} rounded-xl p-4`}>
            <p className="text-xl font-bold">{s.value}</p>
            <p className="text-sm font-medium opacity-80">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 border-b border-slate-100">
          <h3 className="font-semibold text-slate-900">Payroll Records</h3>
          <div className="flex flex-wrap items-center gap-3">
            <select value={monthFilter} onChange={e => setMonthFilter(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none">
              {monthOptions.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
            <select value={yearFilter} onChange={e => setYearFilter(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none">
              {yearOptions.map(y => <option key={y.value} value={y.value}>{y.label}</option>)}
            </select>
            <select value={cinemaFilter} onChange={e => setCinemaFilter(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none">
              <option value="all">All Cinemas</option>
              {cinemas.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <Button onClick={() => { setForm(f => ({ ...f, month: monthFilter, year: yearFilter })); setError(''); setModalOpen(true); }} icon={<Plus className="w-4 h-4" />}>Add Payroll</Button>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading payroll...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  {['Employee', 'Period', 'Basic', 'Allowances', 'Deductions', 'Net Salary', 'Status', ''].map(h => (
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
                        <p className="text-xs text-slate-400 capitalize">{s?.role} &bull; {s?.employee_id}</p>
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-700">{getMonthName(record.month)} {record.year}</td>
                      <td className="py-3 px-4 text-sm text-slate-700">{formatCurrency(record.basic_salary)}</td>
                      <td className="py-3 px-4 text-sm text-emerald-600">+{formatCurrency(record.allowances)}</td>
                      <td className="py-3 px-4 text-sm text-red-500">-{formatCurrency(record.deductions)}</td>
                      <td className="py-3 px-4 text-sm font-bold text-slate-900">{formatCurrency(record.net_salary)}</td>
                      <td className="py-3 px-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${getStatusColor(record.status)}`}>
                          {record.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {record.status === 'pending' && (
                          <Button variant="outline" size="sm" onClick={() => markPaid(record.id)} icon={<Check className="w-3.5 h-3.5" />}>Mark Paid</Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              {filtered.length > 0 && (
                <tfoot>
                  <tr className="border-t-2 border-slate-200 bg-slate-50">
                    <td colSpan={5} className="py-3 px-4 text-sm font-semibold text-slate-700">Total Payroll</td>
                    <td className="py-3 px-4 text-sm font-bold text-blue-600">{formatCurrency(totalPayroll)}</td>
                    <td colSpan={2} />
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Payroll Record" size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} loading={saving}>Save Payroll</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Select label="Cinema" value={form.cinema_id} onChange={e => setForm(f => ({ ...f, cinema_id: e.target.value, staff_id: '', basic_salary: 0 }))} options={[{ value: '', label: 'Select Cinema' }, ...cinemas.map(c => ({ value: c.id, label: c.name }))]} required />
          <Select label="Staff Member" value={form.staff_id} onChange={e => {
            const member = filteredStaff.find(s => s.id === e.target.value);
            setForm(f => ({ ...f, staff_id: e.target.value, basic_salary: member?.salary || 0 }));
          }} options={[{ value: '', label: 'Select Staff' }, ...filteredStaff.map(s => ({ value: s.id, label: `${s.full_name} - ${formatCurrency(s.salary)}/mo` }))]} required />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Month" value={form.month} onChange={e => setForm(f => ({ ...f, month: e.target.value }))} options={monthOptions} />
            <Select label="Year" value={form.year} onChange={e => setForm(f => ({ ...f, year: e.target.value }))} options={yearOptions} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Input label="Basic Salary (₹)" value={form.basic_salary} onChange={e => setForm(f => ({ ...f, basic_salary: parseFloat(e.target.value) || 0 }))} type="number" min={0} />
            <Input label="Allowances (₹)" value={form.allowances} onChange={e => setForm(f => ({ ...f, allowances: parseFloat(e.target.value) || 0 }))} type="number" min={0} />
            <Input label="Deductions (₹)" value={form.deductions} onChange={e => setForm(f => ({ ...f, deductions: parseFloat(e.target.value) || 0 }))} type="number" min={0} />
          </div>
          <div className="bg-blue-50 rounded-xl p-3 text-sm">
            <span className="text-blue-700 font-medium">Net Salary: </span>
            <span className="text-blue-900 font-bold">{formatCurrency(form.basic_salary + form.allowances - form.deductions)}</span>
          </div>
          <Input label="Notes" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Optional notes..." />
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
      </Modal>
    </div>
  );
};
