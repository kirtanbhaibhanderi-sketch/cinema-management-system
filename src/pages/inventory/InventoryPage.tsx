import React, { useEffect, useState } from 'react';
import { Plus, AlertTriangle, Package, CreditCard as Edit2, ArrowUp, ArrowDown } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input, Select } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { supabase } from '../../lib/supabase';
import { InventoryItem, Cinema } from '../../types';
import { formatCurrency } from '../../lib/utils';

const categoryOptions = [
  { value: 'food', label: 'Food' },
  { value: 'beverage', label: 'Beverage' },
  { value: 'merchandise', label: 'Merchandise' },
  { value: 'supplies', label: 'Supplies' },
  { value: 'equipment', label: 'Equipment' },
];

const unitOptions = [
  { value: 'pcs', label: 'Pieces' },
  { value: 'kg', label: 'Kilograms' },
  { value: 'litre', label: 'Litres' },
  { value: 'box', label: 'Boxes' },
  { value: 'pack', label: 'Packs' },
];

const emptyForm = {
  cinema_id: '',
  name: '',
  category: 'food',
  sku: '',
  unit: 'pcs',
  current_stock: 0,
  min_stock_level: 10,
  max_stock_level: 100,
  unit_cost: 0,
  selling_price: 0,
  supplier: '',
};

export const InventoryPage: React.FC = () => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [cinemas, setCinemas] = useState<Cinema[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [transactionModal, setTransactionModal] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [txnForm, setTxnForm] = useState({ type: 'stock_in', quantity: 0, unit_price: 0, notes: '' });
  const [error, setError] = useState('');
  const [cinemaFilter, setCinemaFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const fetchData = async () => {
    setLoading(true);
    const [itemsRes, cinemasRes] = await Promise.all([
      supabase.from('inventory_items').select('*, cinema:cinemas(name)').order('cinema_id').order('category').order('name'),
      supabase.from('cinemas').select('id, name').eq('status', 'active'),
    ]);
    setItems(itemsRes.data || []);
    setCinemas(cinemasRes.data || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const filtered = items.filter(i => {
    const matchCinema = cinemaFilter === 'all' || i.cinema_id === cinemaFilter;
    const matchCat = categoryFilter === 'all' || i.category === categoryFilter;
    return matchCinema && matchCat;
  });

  const lowStockItems = items.filter(i => i.current_stock <= i.min_stock_level);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (item: InventoryItem) => {
    setEditing(item);
    setForm({
      cinema_id: item.cinema_id,
      name: item.name,
      category: item.category,
      sku: item.sku,
      unit: item.unit,
      current_stock: item.current_stock,
      min_stock_level: item.min_stock_level,
      max_stock_level: item.max_stock_level,
      unit_cost: item.unit_cost,
      selling_price: item.selling_price,
      supplier: item.supplier,
    });
    setError('');
    setModalOpen(true);
  };

  const openTransaction = (item: InventoryItem) => {
    setSelectedItem(item);
    setTxnForm({ type: 'stock_in', quantity: 0, unit_price: item.unit_cost, notes: '' });
    setTransactionModal(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.cinema_id) { setError('Name and cinema are required'); return; }
    setSaving(true);
    setError('');
    if (editing) {
      const { error } = await supabase.from('inventory_items').update({ ...form, updated_at: new Date().toISOString() }).eq('id', editing.id);
      if (error) { setError(error.message); setSaving(false); return; }
    } else {
      const { error } = await supabase.from('inventory_items').insert(form);
      if (error) { setError(error.message); setSaving(false); return; }
    }
    setSaving(false);
    setModalOpen(false);
    fetchData();
  };

  const handleTransaction = async () => {
    if (!selectedItem || txnForm.quantity <= 0) { alert('Enter valid quantity'); return; }
    setSaving(true);
    await supabase.from('inventory_transactions').insert({
      item_id: selectedItem.id,
      cinema_id: selectedItem.cinema_id,
      transaction_type: txnForm.type,
      quantity: txnForm.quantity,
      unit_price: txnForm.unit_price,
      notes: txnForm.notes,
    });
    const newStock = txnForm.type === 'stock_in'
      ? selectedItem.current_stock + txnForm.quantity
      : Math.max(0, selectedItem.current_stock - txnForm.quantity);
    await supabase.from('inventory_items').update({ current_stock: newStock, updated_at: new Date().toISOString() }).eq('id', selectedItem.id);
    setSaving(false);
    setTransactionModal(false);
    fetchData();
  };

  const getStockStatus = (item: InventoryItem) => {
    if (item.current_stock <= item.min_stock_level) return { label: 'Low Stock', variant: 'danger' as const };
    if (item.current_stock >= item.max_stock_level * 0.8) return { label: 'Well Stocked', variant: 'success' as const };
    return { label: 'Normal', variant: 'default' as const };
  };

  const catColors: Record<string, string> = {
    food: 'bg-amber-100 text-amber-700',
    beverage: 'bg-blue-100 text-blue-700',
    merchandise: 'bg-rose-100 text-rose-700',
    supplies: 'bg-emerald-100 text-emerald-700',
    equipment: 'bg-slate-100 text-slate-600',
  };

  return (
    <div className="space-y-6">
      {lowStockItems.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-medium text-amber-800">Low Stock Alert</p>
            <p className="text-sm text-amber-700">{lowStockItems.length} item(s) are running low: {lowStockItems.map(i => i.name).join(', ')}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Items', value: items.length, color: 'bg-blue-50 text-blue-700' },
          { label: 'Low Stock', value: lowStockItems.length, color: 'bg-red-50 text-red-700' },
          { label: 'Total Value', value: formatCurrency(items.reduce((s, i) => s + i.current_stock * i.unit_cost, 0)), color: 'bg-emerald-50 text-emerald-700' },
          { label: 'Retail Value', value: formatCurrency(items.reduce((s, i) => s + i.current_stock * i.selling_price, 0)), color: 'bg-amber-50 text-amber-700' },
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
            <h3 className="font-semibold text-slate-900">Inventory Items</h3>
            <p className="text-sm text-slate-500">{filtered.length} items</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select value={cinemaFilter} onChange={e => setCinemaFilter(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none">
              <option value="all">All Cinemas</option>
              {cinemas.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none">
              <option value="all">All Categories</option>
              {categoryOptions.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
            <Button onClick={openCreate} icon={<Plus className="w-4 h-4" />}>Add Item</Button>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading inventory...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  {['Item', 'Category', 'Stock', 'Min/Max', 'Cost / Price', 'Value', 'Status', ''].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(item => {
                  const status = getStockStatus(item);
                  const pct = item.max_stock_level > 0 ? (item.current_stock / item.max_stock_level) * 100 : 0;
                  const cinema = (item as unknown as Record<string,unknown> & {cinema?: {name?: string}}).cinema;
                  return (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4">
                        <p className="text-sm font-medium text-slate-900">{item.name}</p>
                        <p className="text-xs text-slate-400">{cinema?.name} &bull; SKU: {item.sku || '—'}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${catColors[item.category] || 'bg-slate-100 text-slate-600'}`}>{item.category}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className={`text-sm font-bold ${item.current_stock <= item.min_stock_level ? 'text-red-600' : 'text-slate-900'}`}>
                            {item.current_stock}
                          </span>
                          <span className="text-xs text-slate-400">{item.unit}</span>
                        </div>
                        <div className="w-20 h-1 bg-slate-100 rounded-full mt-1">
                          <div className={`h-1 rounded-full ${pct < 20 ? 'bg-red-500' : pct < 60 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${Math.min(100, pct)}%` }} />
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-xs text-slate-500">Min: <span className="text-slate-800 font-medium">{item.min_stock_level}</span></p>
                        <p className="text-xs text-slate-500">Max: <span className="text-slate-800 font-medium">{item.max_stock_level}</span></p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-xs text-slate-500">Cost: <span className="text-slate-800 font-medium">{formatCurrency(item.unit_cost)}</span></p>
                        <p className="text-xs text-slate-500">Sell: <span className="text-emerald-600 font-medium">{formatCurrency(item.selling_price)}</span></p>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm font-medium text-slate-900">{formatCurrency(item.current_stock * item.unit_cost)}</span>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1">
                          <button onClick={() => openTransaction(item)} className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors" title="Record Transaction">
                            <Package className="w-4 h-4" />
                          </button>
                          <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors">
                            <Edit2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Inventory Item' : 'Add Inventory Item'} size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} loading={saving}>{editing ? 'Save Changes' : 'Add Item'}</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Item Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required className="col-span-2" />
            <Select label="Cinema" value={form.cinema_id} onChange={e => setForm(f => ({ ...f, cinema_id: e.target.value }))} options={[{ value: '', label: 'Select Cinema' }, ...cinemas.map(c => ({ value: c.id, label: c.name }))]} required />
            <Select label="Category" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} options={categoryOptions} />
            <Input label="SKU" value={form.sku} onChange={e => setForm(f => ({ ...f, sku: e.target.value }))} />
            <Select label="Unit" value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))} options={unitOptions} />
            <Input label="Current Stock" value={form.current_stock} onChange={e => setForm(f => ({ ...f, current_stock: parseFloat(e.target.value) || 0 }))} type="number" min={0} />
            <Input label="Supplier" value={form.supplier} onChange={e => setForm(f => ({ ...f, supplier: e.target.value }))} />
            <Input label="Min Stock Level" value={form.min_stock_level} onChange={e => setForm(f => ({ ...f, min_stock_level: parseFloat(e.target.value) || 0 }))} type="number" min={0} />
            <Input label="Max Stock Level" value={form.max_stock_level} onChange={e => setForm(f => ({ ...f, max_stock_level: parseFloat(e.target.value) || 0 }))} type="number" min={0} />
            <Input label="Unit Cost (₹)" value={form.unit_cost} onChange={e => setForm(f => ({ ...f, unit_cost: parseFloat(e.target.value) || 0 }))} type="number" min={0} />
            <Input label="Selling Price (₹)" value={form.selling_price} onChange={e => setForm(f => ({ ...f, selling_price: parseFloat(e.target.value) || 0 }))} type="number" min={0} />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
      </Modal>

      <Modal isOpen={transactionModal} onClose={() => setTransactionModal(false)} title={`Record Transaction: ${selectedItem?.name}`} size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setTransactionModal(false)}>Cancel</Button>
            <Button onClick={handleTransaction} loading={saving}>Record</Button>
          </>
        }
      >
        {selectedItem && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <button onClick={() => setTxnForm(f => ({ ...f, type: 'stock_in' }))} className={`flex-1 p-3 rounded-xl border-2 flex items-center justify-center gap-2 text-sm font-medium transition-all ${txnForm.type === 'stock_in' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-600'}`}>
                <ArrowUp className="w-4 h-4" /> Stock In
              </button>
              <button onClick={() => setTxnForm(f => ({ ...f, type: 'stock_out' }))} className={`flex-1 p-3 rounded-xl border-2 flex items-center justify-center gap-2 text-sm font-medium transition-all ${txnForm.type === 'stock_out' ? 'border-red-500 bg-red-50 text-red-700' : 'border-slate-200 text-slate-600'}`}>
                <ArrowDown className="w-4 h-4" /> Stock Out
              </button>
            </div>
            <p className="text-sm text-slate-500">Current Stock: <span className="font-medium text-slate-900">{selectedItem.current_stock} {selectedItem.unit}</span></p>
            <Input label="Quantity" value={txnForm.quantity} onChange={e => setTxnForm(f => ({ ...f, quantity: parseFloat(e.target.value) || 0 }))} type="number" min={0} />
            <Input label="Unit Price (₹)" value={txnForm.unit_price} onChange={e => setTxnForm(f => ({ ...f, unit_price: parseFloat(e.target.value) || 0 }))} type="number" min={0} />
            <Input label="Notes" value={txnForm.notes} onChange={e => setTxnForm(f => ({ ...f, notes: e.target.value }))} />
          </div>
        )}
      </Modal>
    </div>
  );
};
