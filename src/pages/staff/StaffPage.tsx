import React, { useEffect, useState } from 'react';
import { Plus, CreditCard as Edit2, Search, Users, Briefcase, Phone, Mail, Building2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input, Select } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { supabase } from '../../lib/supabase';
import { Staff, Cinema } from '../../types';
import { formatCurrency, formatDate, getStatusColor } from '../../lib/utils';

const roleOptions = [
  { value: 'manager', label: 'Manager' },
  { value: 'cashier', label: 'Cashier' },
  { value: 'staff', label: 'Staff' },
  { value: 'cleaning', label: 'Cleaning' },
  { value: 'security', label: 'Security' },
  { value: 'technician', label: 'Technician' },
];

const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'on_leave', label: 'On Leave' },
];

const emptyForm = {
  cinema_id: '',
  full_name: '',
  email: '',
  password: '',
  phone: '',
  role: 'staff',
  salary: 25000,
  bank_account_number: '',
  bank_name: '',
  account_holder_name: '',
};

export const StaffPage: React.FC = () => {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [cinemas, setCinemas] = useState<Cinema[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Staff | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [cinemaFilter, setCinemaFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');

  const fetchStaff = async () => {
    setLoading(true);
    const [staffRes, cinemasRes] = await Promise.all([
      supabase.from('staff').select('*, cinema:cinemas(name, city)').order('created_at', { ascending: false }),
      supabase.from('cinemas').select('id, name').eq('status', 'active'),
    ]);
    setStaff(staffRes.data || []);
    setCinemas(cinemasRes.data || []);
    setLoading(false);
  };

  useEffect(() => { fetchStaff(); }, []);

  const filtered = staff.filter(s => {
    const matchSearch = !search || s.full_name.toLowerCase().includes(search.toLowerCase()) || s.email.toLowerCase().includes(search.toLowerCase()) || s.employee_id.toLowerCase().includes(search.toLowerCase());
    const matchCinema = cinemaFilter === 'all' || s.cinema_id === cinemaFilter;
    const matchRole = roleFilter === 'all' || s.role === roleFilter;
    return matchSearch && matchCinema && matchRole;
  });

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (s: Staff) => {
    setEditing(s);
    setForm({
      cinema_id: s.cinema_id,
      full_name: s.full_name,
      email: s.email,
      password: '',
      phone: s.phone,
      role: s.role,
      salary: s.salary,
      bank_account_number: (s as unknown as Record<string, unknown> & {bank_account_number?: string}).bank_account_number || '',
      bank_name: (s as unknown as Record<string, unknown> & {bank_name?: string}).bank_name || '',
      account_holder_name: (s as unknown as Record<string, unknown> & {account_holder_name?: string}).account_holder_name || '',
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.full_name || !form.cinema_id || !form.phone) { setError('Name, cinema, and phone are required'); return; }
    if (!editing && (!form.email || !form.password)) { setError('Email and password are required for new staff'); return; }
    if (!editing && form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setSaving(true);
    setError('');

    if (editing) {
      const payload = {
        cinema_id: form.cinema_id,
        full_name: form.full_name,
        phone: form.phone,
        role: form.role,
        salary: form.salary,
        bank_account_number: form.bank_account_number,
        bank_name: form.bank_name,
        account_holder_name: form.account_holder_name,
        updated_at: new Date().toISOString(),
      };
      const { error } = await supabase.from('staff').update(payload).eq('id', editing.id);
      if (error) { setError(error.message); setSaving(false); return; }
    } else {
      // Create auth account via edge function
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({
          email: form.email,
          password: form.password,
          full_name: form.full_name,
          role: form.role,
        }),
      });
      const result = await res.json();
      if (!res.ok) { setError(result.error || 'Failed to create user account'); setSaving(false); return; }

      // Create staff record linked to the new user
      const payload = {
        profile_id: result.user_id,
        cinema_id: form.cinema_id,
        full_name: form.full_name,
        email: form.email,
        phone: form.phone,
        role: form.role,
        salary: form.salary,
        employee_id: `EMP${Date.now().toString().slice(-6)}`,
        department: 'operations',
        join_date: new Date().toISOString().split('T')[0],
        status: 'active',
        address: '',
        emergency_contact: '',
        bank_account_number: form.bank_account_number,
        bank_name: form.bank_name,
        account_holder_name: form.account_holder_name,
      };
      const { error } = await supabase.from('staff').insert(payload);
      if (error) { setError(error.message); setSaving(false); return; }
    }
    setSaving(false);
    setModalOpen(false);
    fetchStaff();
  };

  const stats = {
    total: staff.length,
    active: staff.filter(s => s.status === 'active').length,
    onLeave: staff.filter(s => s.status === 'on_leave').length,
    payroll: staff.filter(s => s.status === 'active').reduce((sum, s) => sum + s.salary, 0),
  };

  const roleColors: Record<string, string> = {
    manager: 'bg-blue-100 text-blue-700',
    cashier: 'bg-emerald-100 text-emerald-700',
    staff: 'bg-slate-100 text-slate-600',
    cleaning: 'bg-amber-100 text-amber-700',
    security: 'bg-red-100 text-red-700',
    technician: 'bg-violet-100 text-violet-700',
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Staff', value: stats.total, color: 'bg-blue-50 text-blue-700' },
          { label: 'Active', value: stats.active, color: 'bg-emerald-50 text-emerald-700' },
          { label: 'On Leave', value: stats.onLeave, color: 'bg-amber-50 text-amber-700' },
          { label: 'Monthly Payroll', value: formatCurrency(stats.payroll), color: 'bg-rose-50 text-rose-700' },
        ].map(s => (
          <div key={s.label} className={`${s.color} rounded-xl p-4`}>
            <p className="text-xl font-bold">{s.value}</p>
            <p className="text-sm font-medium opacity-80">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 border-b border-slate-100">
          <div>
            <h3 className="font-semibold text-slate-900">Staff Directory</h3>
            <p className="text-sm text-slate-500">{filtered.length} employees</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search staff..." className="pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-blue-500 w-52" />
            </div>
            <select value={cinemaFilter} onChange={e => setCinemaFilter(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none">
              <option value="all">All Cinemas</option>
              {cinemas.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none">
              <option value="all">All Roles</option>
              {roleOptions.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
            <Button onClick={openCreate} icon={<Plus className="w-4 h-4" />}>Add Staff</Button>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading staff...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 p-6">
            {filtered.map(member => {
              const cinema = (member as unknown as Record<string,unknown> & {cinema?: {name?: string; city?: string}}).cinema;
              return (
                <div key={member.id} className="border border-slate-200 rounded-xl p-4 hover:shadow-sm transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-bold text-sm">{member.full_name.charAt(0)}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 text-sm">{member.full_name}</p>
                        <p className="text-xs text-slate-400 font-mono">{member.employee_id}</p>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(member.status)}`}>
                      {member.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${roleColors[member.role] || 'bg-slate-100 text-slate-600'}`}>{member.role}</span>
                      <span className="text-xs text-slate-400">{member.department}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Building2 className="w-3.5 h-3.5" />
                      <span>{cinema?.name || 'Unassigned'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Phone className="w-3.5 h-3.5" />
                      <span>{member.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Mail className="w-3.5 h-3.5" />
                      <span className="truncate">{member.email}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
                    <div>
                      <p className="text-xs text-slate-400">Monthly Salary</p>
                      <p className="text-sm font-semibold text-slate-900">{formatCurrency(member.salary)}</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => openEdit(member)} icon={<Edit2 className="w-3.5 h-3.5" />}>Edit</Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Staff Member' : 'Add Staff Member'} size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} loading={saving}>{editing ? 'Save Changes' : 'Add Staff'}</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-sm text-blue-700">
            {editing
              ? 'Update the staff member details below.'
              : 'New staff will receive login credentials to access the system with their assigned role.'}
          </div>
          <Input label="Full Name" value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} placeholder="John Doe" required />
          {!editing && (
            <>
              <Input label="Email Address" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} type="email" placeholder="john@cinemax.com" required />
              <Input label="Password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} type="password" placeholder="Min 6 characters" required />
            </>
          )}
          <Select label="Cinema" value={form.cinema_id} onChange={e => setForm(f => ({ ...f, cinema_id: e.target.value }))} options={[{ value: '', label: 'Select Cinema' }, ...cinemas.map(c => ({ value: c.id, label: c.name }))]} required />
          <Input label="Mobile Number" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} type="tel" placeholder="+91 9876543210" required />
          <Select label="Role" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} options={roleOptions} required />
          <Input label="Monthly Salary (₹)" value={form.salary} onChange={e => setForm(f => ({ ...f, salary: parseFloat(e.target.value) || 0 }))} type="number" min={0} required />
          <div className="border-t border-slate-200 pt-4">
            <h4 className="text-sm font-semibold text-slate-900 mb-3">Bank Details (Optional)</h4>
            <div className="space-y-3">
              <Input label="Account Holder Name" value={form.account_holder_name} onChange={e => setForm(f => ({ ...f, account_holder_name: e.target.value }))} placeholder="Name on bank account" />
              <Input label="Bank Name" value={form.bank_name} onChange={e => setForm(f => ({ ...f, bank_name: e.target.value }))} placeholder="e.g., HDFC Bank" />
              <Input label="Account Number / IFSC" value={form.bank_account_number} onChange={e => setForm(f => ({ ...f, bank_account_number: e.target.value }))} placeholder="Account number or IFSC code" />
            </div>
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
      </Modal>
    </div>
  );
};
