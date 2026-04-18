import React, { useEffect, useState } from 'react';
import { Search, QrCode, X, CheckCircle } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { supabase } from '../../lib/supabase';
import { Booking } from '../../types';
import { formatCurrency, formatDateTime, getStatusColor } from '../../lib/utils';

export const BookingsListPage: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  const fetchBookings = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('bookings')
      .select('*, show:shows(show_date, start_time, movie:movies(title), cinema:cinemas(name))')
      .order('created_at', { ascending: false })
      .limit(200);
    setBookings(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchBookings(); }, []);

  const filtered = bookings.filter(b => {
    const matchSearch = !search ||
      b.booking_number.toLowerCase().includes(search.toLowerCase()) ||
      b.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      b.customer_email.toLowerCase().includes(search.toLowerCase()) ||
      b.customer_phone.includes(search);
    const matchStatus = statusFilter === 'all' || b.status === statusFilter || b.payment_status === statusFilter;
    return matchSearch && matchStatus;
  });

  const cancelBooking = async (id: string) => {
    await supabase.from('bookings').update({ status: 'cancelled', payment_status: 'refunded' }).eq('id', id);
    fetchBookings();
    setSelectedBooking(null);
  };

  const markUsed = async (id: string) => {
    await supabase.from('bookings').update({ status: 'used' }).eq('id', id);
    fetchBookings();
    setSelectedBooking(null);
  };

  const stats = {
    total: bookings.length,
    confirmed: bookings.filter(b => b.status === 'confirmed').length,
    revenue: bookings.filter(b => b.payment_status === 'paid').reduce((s, b) => s + b.total_amount, 0),
    cancelled: bookings.filter(b => b.status === 'cancelled').length,
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Bookings', value: stats.total, color: 'bg-blue-50 text-blue-700' },
          { label: 'Confirmed', value: stats.confirmed, color: 'bg-emerald-50 text-emerald-700' },
          { label: 'Revenue', value: formatCurrency(stats.revenue), color: 'bg-amber-50 text-amber-700' },
          { label: 'Cancelled', value: stats.cancelled, color: 'bg-red-50 text-red-700' },
        ].map(s => (
          <div key={s.label} className={`${s.color} rounded-xl p-4`}>
            <p className="text-xl font-bold">{s.value}</p>
            <p className="text-sm font-medium opacity-80">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 border-b border-slate-100">
          <h3 className="font-semibold text-slate-900">All Bookings</h3>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-none">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search booking, customer..."
                className="pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-blue-500 w-full sm:w-64"
              />
            </div>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none"
            >
              <option value="all">All Status</option>
              <option value="confirmed">Confirmed</option>
              <option value="used">Used</option>
              <option value="cancelled">Cancelled</option>
              <option value="paid">Paid</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center text-slate-400">Loading bookings...</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  {['Booking #', 'Customer', 'Movie / Show', 'Seats', 'Amount', 'Payment', 'Status', ''].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(booking => {
                  const show = (booking as unknown as Record<string,unknown> & {show?: {show_date?: string; start_time?: string; movie?: {title?: string}; cinema?: {name?: string}}}).show;
                  return (
                    <tr key={booking.id} className="hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => setSelectedBooking(booking)}>
                      <td className="py-3 px-4">
                        <span className="font-mono text-sm font-medium text-blue-600">{booking.booking_number}</span>
                        <p className="text-xs text-slate-400 mt-0.5">{formatDateTime(booking.created_at)}</p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-sm font-medium text-slate-900">{booking.customer_name}</p>
                        <p className="text-xs text-slate-400">{booking.customer_phone}</p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-sm font-medium text-slate-900">{show?.movie?.title}</p>
                        <p className="text-xs text-slate-400">{show?.cinema?.name}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-slate-700">{booking.total_seats} seat(s)</span>
                        <p className="text-xs text-slate-400 capitalize">{booking.booking_type}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm font-semibold text-slate-900">{formatCurrency(booking.total_amount)}</span>
                        {booking.discount > 0 && <p className="text-xs text-emerald-600">-{formatCurrency(booking.discount)} off</p>}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${getStatusColor(booking.payment_status)}`}>
                          {booking.payment_status}
                        </span>
                        <p className="text-xs text-slate-400 mt-0.5 uppercase">{booking.payment_method}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${getStatusColor(booking.status)}`}>
                          {booking.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <QrCode className="w-4 h-4 text-slate-400" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Modal isOpen={!!selectedBooking} onClose={() => setSelectedBooking(null)} title="Booking Details" size="md">
        {selectedBooking && (
          <div className="space-y-4">
            <div className="bg-slate-50 rounded-xl p-4 space-y-2">
              <div className="flex justify-between text-sm"><span className="text-slate-500">Booking #</span><span className="font-mono font-bold text-blue-600">{selectedBooking.booking_number}</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-500">Customer</span><span className="font-medium">{selectedBooking.customer_name}</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-500">Email</span><span>{selectedBooking.customer_email}</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-500">Phone</span><span>{selectedBooking.customer_phone}</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-500">Seats</span><span>{selectedBooking.total_seats}</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-500">Subtotal</span><span>{formatCurrency(selectedBooking.subtotal)}</span></div>
              {selectedBooking.discount > 0 && <div className="flex justify-between text-sm text-emerald-600"><span>Discount</span><span>-{formatCurrency(selectedBooking.discount)}</span></div>}
              <div className="flex justify-between text-sm"><span className="text-slate-500">GST</span><span>{formatCurrency(selectedBooking.taxes)}</span></div>
              <div className="flex justify-between font-bold text-base border-t border-slate-200 pt-2"><span>Total</span><span className="text-blue-600">{formatCurrency(selectedBooking.total_amount)}</span></div>
            </div>
            <div className="flex gap-2">
              {selectedBooking.status === 'confirmed' && (
                <>
                  <Button variant="primary" size="sm" onClick={() => markUsed(selectedBooking.id)} icon={<CheckCircle className="w-4 h-4" />} className="flex-1">Mark as Used</Button>
                  <Button variant="danger" size="sm" onClick={() => cancelBooking(selectedBooking.id)} icon={<X className="w-4 h-4" />} className="flex-1">Cancel & Refund</Button>
                </>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
