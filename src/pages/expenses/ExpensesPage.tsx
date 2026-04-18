import React, { useEffect, useState } from 'react';
import { Plus, Receipt, Filter } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { supabase } from '../../lib/supabase';
import { Expense, Cinema } from '../../types';
import { formatCurrency, formatDate, getStatusColor } from '../../lib/utils';

const categoryOptions = [
  { value: 'rent', label: 'Rent' },
  { value: 'utilities', label: 'Utilities' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'salary', label: 'Salary' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'supplies', label: 'Supplies' },
  { value: 'insurance', label: 'Insurance' },
  { value: 'other', label: 'Other' },
];

const paymentOptions = [
  { value: 'cash', label: 'Cash' },
  { value: 'bank', label: 'Bank Transfer' },
  { value: 'card', label: 'Card' },
  { value: 'upi', label: 'UPI' },
];

const emptyForm = {
  cinema_id: '',
  category: 'rent',
  description: '',
  amount: 0,
  expense_date: new Date().toISOString().split('T')[0],
  payment_method: 'bank',
  status: 'approved',
};

export const ExpensesPage: React.FC = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [cinemas, setCinemas] = useState<Cinema[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [cinemaFilter, setCinemaFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [monthFilter, setMonthFilter] = useState(new Date().toISOString().slice(0, 7));

  const fetchData = async () => {
    setLoading(true);
    const [expRes, cinRes] = await Promise.all([
      supabase.from('expenses').select('*, cinema:cinemas(name)').order('expense_date', { ascending: false }),
      supabase.from('cinemas').select('id, name'),
    ]);
    setExpenses(expRes.data || []);
    setCinemas(cinRes.data || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const filtered = expenses.filter(e => {
    const matchCinema = cinemaFilter === 'all' || e.cinema_id === cinemaFilter;
    const matchCat = categoryFilter === 'all' || e.category === categoryFilter;
    const matchMonth = !monthFilter || e.expense_date.startsWith(monthFilter);
    return matchCinema && matchCat && matchMonth;
  });

  const totalExpense = filtered.reduce((s, e) => s + e.amount, 0);

  const byCat = categoryOptions.reduce<Record<string, number>>((acc, c) => {
    acc[c.value] = filtered.filter(e => e.category === c.value).reduce((s, e) => s + e.amount, 0);
    return acc;
  }, {});

  const handleSave = async () => {
    if (!form.cinema_id || !form.description || form.amount <= 0) { setError('All fields are required and amount must be positive'); return; }
    setSaving(true);
    setError('');
    const { error } = await supabase.from('expenses').insert(form);
    if (error) { setError(error.message); setSaving(false); return; }
    setSaving(false);
    setModalOpen(false);
    fetchData();
  };

  const catColors: Record<string, string> = {
    rent: 'bg-blue-100 text-blue-700',
    utilities: 'bg-amber-100 text-amber-700',
    maintenance: 'bg-slate-100 text-slate-700',
    salary: 'bg-emerald-100 text-emerald-700',
    marketing: 'bg-rose-100 text-rose-700',
    supplies: 'bg-orange-100 text-orange-700',
    insurance: 'bg-teal-100 text-teal-700',
    other: 'bg-gray-100 text-gray-600',
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-red-50 text-red-700 rounded-xl p-4 lg:col-span-2">
          <p className="text-2xl font-bold">{formatCurrency(totalExpense)}</p>
          <p className="text-sm font-medium opacity-80">Total Expenses (filtered)</p>
        </div>
        <div className="bg-amber-50 text-amber-700 rounded-xl p-4">
          <p className="text-2xl font-bold">{formatCurrency(byCat['rent'] + byCat['utilities'])}</p>
          <p className="text-sm font-medium opacity-80">Rent & Utilities</p>
        </div>
        <div className="bg-blue-50 text-blue-700 rounded-xl p-4">
          <p className="text-2xl font-bold">{formatCurrency(byCat['maintenance'] + byCat['marketing'])}</p>
          <p className="text-sm font-medium opacity-80">Operations</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 border-b border-slate-100">
          <div>
            <h3 className="font-semibold text-slate-900">Expense Records</h3>
            <p className="text-sm text-slate-500">{filtered.length} records</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <input type="month" value={monthFilter} onChange={e => setMonthFilter(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none" />
            <select value={cinemaFilter} onChange={e => setCinemaFilter(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none">
              <option value="all">All Cinemas</option>
              {cinemas.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none">
              <option value="all">All Categories</option>
              {categoryOptions.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
            <Button onClick={() => { setForm(emptyForm); setError(''); setModalOpen(true); }} icon={<Plus className="w-4 h-4" />}>Add Expense</Button>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading expenses...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  {['Date', 'Cinema', 'Category', 'Description', 'Amount', 'Payment', 'Status'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(expense => {
                  const cinema = (expense as unknown as Record<string,unknown> & {cinema?: {name?: string}}).cinema;
                  return (
                    <tr key={expense.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 text-sm text-slate-700">{formatDate(expense.expense_date)}</td>
                      <td className="py-3 px-4 text-sm text-slate-700">{cinema?.name}</td>
                      <td className="py-3 px-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${catColors[expense.category] || 'bg-slate-100 text-slate-600'}`}>
                          {expense.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-700 max-w-xs truncate">{expense.description}</td>
                      <td className="py-3 px-4 text-sm font-semibold text-red-600">{formatCurrency(expense.amount)}</td>
                      <td className="py-3 px-4 text-xs text-slate-500 uppercase">{expense.payment_method}</td>
                      <td className="py-3 px-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${getStatusColor(expense.status)}`}>
                          {expense.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-200 bg-slate-50">
                  <td colSpan={4} className="py-3 px-4 text-sm font-semibold text-slate-700">Total</td>
                  <td className="py-3 px-4 text-sm font-bold text-red-600">{formatCurrency(totalExpense)}</td>
                  <td colSpan={2} />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Expense" size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} loading={saving}>Add Expense</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Select label="Cinema" value={form.cinema_id} onChange={e => setForm(f => ({ ...f, cinema_id: e.target.value }))} options={[{ value: '', label: 'Select Cinema' }, ...cinemas.map(c => ({ value: c.id, label: c.name }))]} required />
          <Select label="Category" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} options={categoryOptions} />
          <Textarea label="Description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Describe the expense..." required />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Amount (₹)" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: parseFloat(e.target.value) || 0 }))} type="number" min={0} required />
            <Input label="Expense Date" value={form.expense_date} onChange={e => setForm(f => ({ ...f, expense_date: e.target.value }))} type="date" required />
          </div>
          <Select label="Payment Method" value={form.payment_method} onChange={e => setForm(f => ({ ...f, payment_method: e.target.value }))} options={paymentOptions} />
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
      </Modal>
    </div>
  );
};
