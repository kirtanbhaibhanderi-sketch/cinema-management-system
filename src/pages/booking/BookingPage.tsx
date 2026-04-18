import React, { useEffect, useState } from 'react';
import { Ticket, Check, X, QrCode, ChevronRight } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { supabase } from '../../lib/supabase';
import { Show, Seat, Cinema, Movie, Screen } from '../../types';
import { formatCurrency, formatDate, formatTime, generateBookingNumber, calculateTax } from '../../lib/utils';

type BookingStep = 'select-show' | 'select-seats' | 'customer-info' | 'payment' | 'confirmation';

const seatTypeColors: Record<string, string> = {
  standard: 'bg-sky-500 hover:bg-sky-600',
  premium: 'bg-amber-500 hover:bg-amber-600',
  vip: 'bg-rose-500 hover:bg-rose-600',
  booked: 'bg-slate-300 cursor-not-allowed',
  selected: 'bg-emerald-500 ring-2 ring-emerald-300',
  wheelchair: 'bg-teal-500 hover:bg-teal-600',
};

export const BookingPage: React.FC = () => {
  const [step, setStep] = useState<BookingStep>('select-show');
  const [cinemas, setCinemas] = useState<Cinema[]>([]);
  const [shows, setShows] = useState<Show[]>([]);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [bookedSeatIds, setBookedSeatIds] = useState<Set<string>>(new Set());
  const [selectedShow, setSelectedShow] = useState<Show | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<Seat[]>([]);
  const [selectedCinema, setSelectedCinema] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [bookingRef, setBookingRef] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<string>('card');

  const [customer, setCustomer] = useState({ name: '', email: '', phone: '' });

  useEffect(() => {
    supabase.from('cinemas').select('*').eq('status', 'active').then(({ data }) => setCinemas(data || []));
  }, []);

  useEffect(() => {
    if (!selectedCinema || !selectedDate) return;
    setLoading(true);
    supabase.from('shows')
      .select('*, movie:movies(title, duration_minutes, poster_url, rating, genre), screen:screens(name, screen_type)')
      .eq('cinema_id', selectedCinema)
      .eq('show_date', selectedDate)
      .neq('status', 'cancelled')
      .then(({ data }) => { setShows(data || []); setLoading(false); });
  }, [selectedCinema, selectedDate]);

  const selectShow = async (show: Show) => {
    setSelectedShow(show);
    setSelectedSeats([]);
    const { data: seatsData } = await supabase.from('seats').select('*').eq('screen_id', show.screen_id).eq('is_active', true).order('row_label').order('seat_number');
    const { data: bookedData } = await supabase.from('booking_seats').select('seat_id').eq('show_id', show.id);
    setSeats(seatsData || []);
    setBookedSeatIds(new Set((bookedData || []).map(b => b.seat_id)));
    setStep('select-seats');
  };

  const toggleSeat = (seat: Seat) => {
    if (bookedSeatIds.has(seat.id)) return;
    setSelectedSeats(prev =>
      prev.find(s => s.id === seat.id) ? prev.filter(s => s.id !== seat.id) : [...prev, seat]
    );
  };

  const getSeatPrice = (type: string) => {
    if (!selectedShow) return 0;
    if (type === 'premium') return selectedShow.premium_price;
    if (type === 'vip') return selectedShow.vip_price;
    return selectedShow.base_price;
  };

  const subtotal = selectedSeats.reduce((sum, s) => sum + getSeatPrice(s.seat_type), 0);
  const taxes = calculateTax(subtotal - discount);
  const total = subtotal - discount + taxes;

  const applyCoupon = async () => {
    const { data } = await supabase.from('coupons').select('*').eq('code', couponCode.toUpperCase()).eq('is_active', true).maybeSingle();
    if (!data) { alert('Invalid or expired coupon'); return; }
    if (subtotal < data.min_booking_amount) { alert(`Minimum booking amount: ${formatCurrency(data.min_booking_amount)}`); return; }
    const disc = data.discount_type === 'percentage'
      ? Math.min(subtotal * data.discount_value / 100, data.max_discount)
      : Math.min(data.discount_value, data.max_discount);
    setDiscount(disc);
    alert(`Coupon applied! You save ${formatCurrency(disc)}`);
  };

  const confirmBooking = async () => {
    if (!selectedShow || selectedSeats.length === 0) return;
    if (!customer.name || !customer.email || !customer.phone) { alert('Please fill all customer details'); return; }
    setSaving(true);
    const bookingNumber = generateBookingNumber();
    const { data: booking, error: bErr } = await supabase.from('bookings').insert({
      booking_number: bookingNumber,
      show_id: selectedShow.id,
      customer_name: customer.name,
      customer_email: customer.email,
      customer_phone: customer.phone,
      total_seats: selectedSeats.length,
      subtotal,
      discount,
      taxes,
      total_amount: total,
      payment_method: paymentMethod,
      payment_status: 'paid',
      booking_type: 'counter',
      status: 'confirmed',
      coupon_code: couponCode,
      qr_code: `CINEMAX:${bookingNumber}`,
    }).select().single();

    if (bErr || !booking) { alert('Booking failed'); setSaving(false); return; }

    await supabase.from('booking_seats').insert(
      selectedSeats.map(s => ({
        booking_id: booking.id,
        seat_id: s.id,
        show_id: selectedShow.id,
        seat_type: s.seat_type,
        price: getSeatPrice(s.seat_type),
      }))
    );

    setBookingRef(bookingNumber);
    setStep('confirmation');
    setSaving(false);
  };

  const reset = () => {
    setStep('select-show');
    setSelectedShow(null);
    setSelectedSeats([]);
    setCustomer({ name: '', email: '', phone: '' });
    setCouponCode('');
    setDiscount(0);
    setBookingRef('');
  };

  const rowGroups = seats.reduce<Record<string, Seat[]>>((acc, seat) => {
    if (!acc[seat.row_label]) acc[seat.row_label] = [];
    acc[seat.row_label].push(seat);
    return acc;
  }, {});

  if (step === 'confirmation') {
    return (
      <div className="max-w-lg mx-auto">
        <Card className="text-center">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-10 h-10 text-emerald-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Booking Confirmed!</h2>
          <p className="text-slate-500 mb-6">Your tickets have been booked successfully.</p>

          <div className="bg-slate-50 rounded-xl p-6 text-left mb-6 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Booking Reference</span>
              <span className="font-bold text-slate-900 font-mono">{bookingRef}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Movie</span>
              <span className="font-medium text-slate-900">{(selectedShow as unknown as Record<string,unknown> & {movie?: {title?: string}})?.movie?.title}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Date & Time</span>
              <span className="font-medium text-slate-900">{selectedShow && formatDate(selectedShow.show_date)} at {selectedShow && formatTime(selectedShow.start_time)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Seats</span>
              <span className="font-medium text-slate-900">{selectedSeats.map(s => `${s.row_label}${s.seat_number}`).join(', ')}</span>
            </div>
            <div className="flex justify-between text-sm border-t border-slate-200 pt-3 font-bold">
              <span className="text-slate-900">Total Paid</span>
              <span className="text-emerald-600">{formatCurrency(total)}</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 p-4 bg-slate-50 rounded-xl mb-6">
            <QrCode className="w-16 h-16 text-slate-400" />
            <div className="text-left">
              <p className="text-sm font-medium text-slate-900">QR Ticket Ready</p>
              <p className="text-xs text-slate-500">Show at cinema entrance</p>
              <p className="text-xs font-mono text-blue-600 mt-1">CINEMAX:{bookingRef}</p>
            </div>
          </div>

          <Button onClick={reset} className="w-full">Book Another Ticket</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm">
        {(['select-show', 'select-seats', 'customer-info', 'payment'] as BookingStep[]).map((s, i) => (
          <React.Fragment key={s}>
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${step === s ? 'bg-blue-100 text-blue-700 font-medium' : 'text-slate-400'}`}>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${step === s ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500'}`}>{i + 1}</span>
              <span className="hidden sm:inline capitalize">{s.replace(/-/g, ' ')}</span>
            </div>
            {i < 3 && <ChevronRight className="w-4 h-4 text-slate-300" />}
          </React.Fragment>
        ))}
      </div>

      {step === 'select-show' && (
        <Card>
          <h3 className="font-semibold text-slate-900 mb-4">Select a Show</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <Select
              label="Cinema"
              value={selectedCinema}
              onChange={e => setSelectedCinema(e.target.value)}
              options={[{ value: '', label: 'Choose Cinema' }, ...cinemas.map(c => ({ value: c.id, label: `${c.name} - ${c.city}` }))]}
            />
            <Input label="Date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} type="date" />
          </div>

          {loading && <div className="text-center py-8 text-slate-400">Loading shows...</div>}
          {!loading && shows.length === 0 && selectedCinema && (
            <div className="text-center py-8">
              <Ticket className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">No shows available for this date</p>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {shows.map(show => {
              const movie = (show as unknown as Record<string,unknown> & {movie?: Movie}).movie;
              const screen = (show as unknown as Record<string,unknown> & {screen?: Screen}).screen;
              const occupancy = show.available_seats > 0 ? (show.booked_seats / show.available_seats) * 100 : 0;
              return (
                <div
                  key={show.id}
                  onClick={() => selectShow(show)}
                  className="flex gap-4 p-4 border border-slate-200 rounded-xl hover:border-blue-300 hover:bg-blue-50/30 cursor-pointer transition-all"
                >
                  <img
                    src={movie?.poster_url || 'https://images.pexels.com/photos/2774556/pexels-photo-2774556.jpeg?w=100'}
                    alt=""
                    className="w-16 h-22 object-cover rounded-lg flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-slate-900 text-sm leading-tight">{movie?.title}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">{screen?.name}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-sm font-bold text-blue-600">{formatTime(show.start_time)}</span>
                      <span className="text-xs text-slate-400">–</span>
                      <span className="text-xs text-slate-400">{formatTime(show.end_time)}</span>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-slate-500">From {formatCurrency(show.base_price)}</span>
                      <span className="text-xs text-slate-500">{show.available_seats - show.booked_seats} seats left</span>
                    </div>
                    <div className="w-full h-1 bg-slate-100 rounded-full mt-1">
                      <div className="h-1 bg-blue-500 rounded-full" style={{ width: `${occupancy}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {step === 'select-seats' && selectedShow && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 space-y-4">
            <Card>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-semibold text-slate-900">Select Seats</h3>
                  <p className="text-sm text-slate-500">{selectedSeats.length} seat(s) selected</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setStep('select-show')}>← Back</Button>
              </div>

              <div className="mb-6">
                <div className="bg-gradient-to-b from-slate-200 to-transparent h-12 rounded-xl flex items-start justify-center pt-2 mb-8">
                  <span className="text-xs font-medium text-slate-500 uppercase tracking-widest">SCREEN</span>
                </div>

                {Object.entries(rowGroups).map(([row, rowSeats]) => (
                  <div key={row} className="flex items-center gap-2 mb-2">
                    <span className="w-6 text-xs font-bold text-slate-400 text-center flex-shrink-0">{row}</span>
                    <div className="flex flex-wrap gap-1.5">
                      {rowSeats.sort((a, b) => a.seat_number - b.seat_number).map(seat => {
                        const isBooked = bookedSeatIds.has(seat.id);
                        const isSelected = selectedSeats.find(s => s.id === seat.id);
                        return (
                          <button
                            key={seat.id}
                            onClick={() => toggleSeat(seat)}
                            disabled={isBooked}
                            title={`${row}${seat.seat_number} - ${seat.seat_type}`}
                            className={`w-7 h-7 rounded-md text-white text-xs font-medium transition-all transform hover:scale-105 ${
                              isBooked ? seatTypeColors.booked :
                              isSelected ? seatTypeColors.selected :
                              seatTypeColors[seat.seat_type] || seatTypeColors.standard
                            }`}
                          >
                            {seat.seat_number}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {seats.length === 0 && (
                  <div className="text-center py-8 text-slate-400">
                    <p className="text-sm">No seat layout defined for this screen.</p>
                    <p className="text-xs mt-1">Please add seats via Screen Management.</p>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-4 pt-4 border-t border-slate-100">
                {[
                  { color: 'bg-sky-500', label: 'Standard', price: formatCurrency(selectedShow.base_price) },
                  { color: 'bg-amber-500', label: 'Premium', price: formatCurrency(selectedShow.premium_price) },
                  { color: 'bg-rose-500', label: 'VIP', price: formatCurrency(selectedShow.vip_price) },
                  { color: 'bg-slate-300', label: 'Booked', price: null },
                  { color: 'bg-emerald-500', label: 'Selected', price: null },
                ].map(item => (
                  <div key={item.label} className="flex items-center gap-2">
                    <div className={`w-5 h-5 rounded ${item.color}`} />
                    <span className="text-xs text-slate-600">{item.label}{item.price && ` (${item.price})`}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="space-y-4">
            <Card>
              <h4 className="font-semibold text-slate-900 mb-4">Order Summary</h4>
              {selectedSeats.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-4">No seats selected</p>
              ) : (
                <div className="space-y-2 mb-4">
                  {selectedSeats.map(s => (
                    <div key={s.id} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className={`w-4 h-4 rounded text-[10px] text-white flex items-center justify-center ${seatTypeColors[s.seat_type]?.split(' ')[0]}`}></div>
                        <span className="text-slate-700">{s.row_label}{s.seat_number}</span>
                        <span className="text-xs text-slate-400 capitalize">({s.seat_type})</span>
                      </div>
                      <span className="font-medium text-slate-900">{formatCurrency(getSeatPrice(s.seat_type))}</span>
                    </div>
                  ))}
                </div>
              )}
              {selectedSeats.length > 0 && (
                <>
                  <div className="space-y-2 pt-3 border-t border-slate-100 text-sm">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal</span>
                      <span>{formatCurrency(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-emerald-600">
                      <span>Discount</span>
                      <span>-{formatCurrency(discount)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>GST (18%)</span>
                      <span>{formatCurrency(taxes)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-slate-900 text-base border-t border-slate-200 pt-2">
                      <span>Total</span>
                      <span className="text-blue-600">{formatCurrency(total)}</span>
                    </div>
                  </div>
                  <Button onClick={() => setStep('customer-info')} className="w-full mt-4" disabled={selectedSeats.length === 0}>
                    Continue
                  </Button>
                </>
              )}
            </Card>
          </div>
        </div>
      )}

      {step === 'customer-info' && (
        <div className="max-w-xl mx-auto space-y-4">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-900">Customer Details</h3>
              <Button variant="ghost" size="sm" onClick={() => setStep('select-seats')}>← Back</Button>
            </div>
            <div className="space-y-4">
              <Input label="Full Name" value={customer.name} onChange={e => setCustomer(c => ({ ...c, name: e.target.value }))} placeholder="John Doe" required />
              <Input label="Email" value={customer.email} onChange={e => setCustomer(c => ({ ...c, email: e.target.value }))} type="email" placeholder="john@example.com" required />
              <Input label="Phone" value={customer.phone} onChange={e => setCustomer(c => ({ ...c, phone: e.target.value }))} type="tel" placeholder="+91 9876543210" required />
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100">
              <div className="flex gap-2">
                <input
                  value={couponCode}
                  onChange={e => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="COUPON CODE"
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase focus:outline-none focus:border-blue-500"
                />
                <Button variant="outline" size="sm" onClick={applyCoupon}>Apply</Button>
              </div>
              {discount > 0 && <p className="text-xs text-emerald-600 mt-1">Coupon applied! Saving {formatCurrency(discount)}</p>}
            </div>
            <Button onClick={() => setStep('payment')} className="w-full mt-4">Continue to Payment</Button>
          </Card>
        </div>
      )}

      {step === 'payment' && (
        <div className="max-w-xl mx-auto space-y-4">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-900">Payment</h3>
              <Button variant="ghost" size="sm" onClick={() => setStep('customer-info')}>← Back</Button>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              {[
                { value: 'card', label: 'Credit/Debit Card' },
                { value: 'upi', label: 'UPI' },
                { value: 'wallet', label: 'Digital Wallet' },
                { value: 'cash', label: 'Cash' },
              ].map(m => (
                <button
                  key={m.value}
                  onClick={() => setPaymentMethod(m.value)}
                  className={`p-4 rounded-xl border-2 text-sm font-medium transition-all ${paymentMethod === m.value ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="bg-slate-50 rounded-xl p-4 mb-4 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600"><span>Customer</span><span className="font-medium text-slate-900">{customer.name}</span></div>
              <div className="flex justify-between text-slate-600"><span>Seats</span><span className="font-medium text-slate-900">{selectedSeats.length} seat(s)</span></div>
              <div className="flex justify-between font-bold text-base border-t border-slate-200 pt-2"><span>Total</span><span className="text-blue-600">{formatCurrency(total)}</span></div>
            </div>

            <Button onClick={confirmBooking} loading={saving} className="w-full" size="lg">
              Confirm Booking – {formatCurrency(total)}
            </Button>
          </Card>
        </div>
      )}
    </div>
  );
};
