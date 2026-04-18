import React, { useEffect, useState } from 'react';
import { Plus, Tag, CreditCard as Edit2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input, Select } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { supabase } from '../../lib/supabase';
import { Coupon } from '../../types';
import { formatCurrency, formatDate } from '../../lib/utils';

const emptyForm = {
  code: '',
  description: '',
  discount_type: 'percentage',
  discount_value: 10,
  min_booking_amount: 0,
  max_discount: 500,
  usage_limit: 100,
  valid_from: new Date().toISOString().split('T')[0],
  valid_until: new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0],
  is_active: true,
};

export const CouponsPage: React.FC = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const fetchCoupons = async () => {
    setLoading(true);
    const { data } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });
    setCoupons(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchCoupons(); }, []);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setError(''); setModalOpen(true); };
  const openEdit = (c: Coupon) => {
    setEditing(c);
    setForm({ code: c.code, description: c.description, discount_type: c.discount_type, discount_value: c.discount_value, min_booking_amount: c.min_booking_amount, max_discount: c.max_discount, usage_limit: c.usage_limit, valid_from: c.valid_from, valid_until: c.valid_until, is_active: c.is_active });
    setError(''); setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.code) { setError('Coupon code is required'); return; }
    setSaving(true); setError('');
    if (editing) {
      const { error } = await supabase.from('coupons').update(form).eq('id', editing.id);
      if (error) { setError(error.message); setSaving(false); return; }
    } else {
      const { error } = await supabase.from('coupons').insert(form);
      if (error) { setError(error.message); setSaving(false); return; }
    }
    setSaving(false); setModalOpen(false); fetchCoupons();
  };

  const isExpired = (c: Coupon) => new Date(c.valid_until) < new Date();

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div>
            <h3 className="font-semibold text-slate-900">Coupons & Discounts</h3>
            <p className="text-sm text-slate-500">{coupons.length} coupons</p>
          </div>
          <Button onClick={openCreate} icon={<Plus className="w-4 h-4" />}>Create Coupon</Button>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading coupons...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 p-6">
            {coupons.map(coupon => (
              <div key={coupon.id} className={`border rounded-xl p-5 relative overflow-hidden ${!coupon.is_active || isExpired(coupon) ? 'border-slate-200 bg-slate-50 opacity-70' : 'border-blue-200 bg-gradient-to-br from-blue-50 to-white'}`}>
                <div className="absolute top-0 right-0 w-20 h-20 bg-blue-100/50 rounded-full -translate-y-1/2 translate-x-1/2" />
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Tag className="w-4 h-4 text-blue-500" />
                    <span className="font-mono font-bold text-blue-700 text-lg tracking-wider">{coupon.code}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {isExpired(coupon) && <Badge variant="danger">Expired</Badge>}
                    {!coupon.is_active && !isExpired(coupon) && <Badge>Inactive</Badge>}
                    {coupon.is_active && !isExpired(coupon) && <Badge variant="success">Active</Badge>}
                    <button onClick={() => openEdit(coupon)} className="p-1 rounded text-slate-400 hover:text-blue-600">
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-slate-600 mb-3">{coupon.description}</p>
                <div className="bg-white/60 rounded-lg p-3 mb-3">
                  <p className="text-xl font-bold text-slate-900">
                    {coupon.discount_type === 'percentage' ? `${coupon.discount_value}% OFF` : `₹${coupon.discount_value} OFF`}
                  </p>
                  <p className="text-xs text-slate-500">
                    Min: {formatCurrency(coupon.min_booking_amount)} &bull; Max discount: {formatCurrency(coupon.max_discount)}
                  </p>
                </div>
                <div className="flex justify-between text-xs text-slate-500">
                  <span>Used: {coupon.used_count}/{coupon.usage_limit}</span>
                  <span>Till: {formatDate(coupon.valid_until)}</span>
                </div>
                <div className="w-full h-1 bg-slate-100 rounded-full mt-2">
                  <div className="h-1 bg-blue-500 rounded-full" style={{ width: `${Math.min(100, (coupon.used_count / coupon.usage_limit) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Coupon' : 'Create Coupon'} size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} loading={saving}>{editing ? 'Save Changes' : 'Create Coupon'}</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Coupon Code" value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} placeholder="WELCOME20" required />
          <Input label="Description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Welcome discount for new users" />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Discount Type" value={form.discount_type} onChange={e => setForm(f => ({ ...f, discount_type: e.target.value }))} options={[{ value: 'percentage', label: 'Percentage (%)' }, { value: 'flat', label: 'Flat Amount (₹)' }]} />
            <Input label={form.discount_type === 'percentage' ? 'Discount %' : 'Discount Amount (₹)'} value={form.discount_value} onChange={e => setForm(f => ({ ...f, discount_value: parseFloat(e.target.value) || 0 }))} type="number" min={0} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Min Booking Amount (₹)" value={form.min_booking_amount} onChange={e => setForm(f => ({ ...f, min_booking_amount: parseFloat(e.target.value) || 0 }))} type="number" min={0} />
            <Input label="Max Discount (₹)" value={form.max_discount} onChange={e => setForm(f => ({ ...f, max_discount: parseFloat(e.target.value) || 0 }))} type="number" min={0} />
          </div>
          <Input label="Usage Limit" value={form.usage_limit} onChange={e => setForm(f => ({ ...f, usage_limit: parseInt(e.target.value) || 1 }))} type="number" min={1} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Valid From" value={form.valid_from} onChange={e => setForm(f => ({ ...f, valid_from: e.target.value }))} type="date" />
            <Input label="Valid Until" value={form.valid_until} onChange={e => setForm(f => ({ ...f, valid_until: e.target.value }))} type="date" />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))} className="w-4 h-4 accent-blue-600" />
            <span className="text-sm font-medium text-slate-700">Active</span>
          </label>
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
      </Modal>
    </div>
  );
};
