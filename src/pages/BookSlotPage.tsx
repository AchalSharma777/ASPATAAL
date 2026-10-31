import { useEffect, useState } from 'react';
import { ArrowLeft, GraduationCap, Clock, Calendar, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { formatINR, formatTime, formatDate, generateBookingCode, getLocalDateKey } from '@/lib/constants';
import { navigate } from '@/lib/router';
import type { Doctor, Facility, Slot } from '@/lib/types';

interface BookSlotPageProps {
  doctorId: string;
  facilityId: string;
}

export function BookSlotPage({ doctorId, facilityId }: BookSlotPageProps) {
  const { user, profile } = useAuth();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [facility, setFacility] = useState<Facility | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');

  useEffect(() => {
    (async () => {
      const { data: doc } = await supabase.from('doctors').select('*').eq('id', doctorId).maybeSingle();
      const { data: fac } = await supabase.from('facilities').select('*').eq('id', facilityId).maybeSingle();

      setDoctor(doc as Doctor | null);
      setFacility(fac as Facility | null);

      const threeDaysLater = new Date();
      threeDaysLater.setDate(threeDaysLater.getDate() + 3);

      const { data: sl } = await supabase
        .from('slots')
        .select('*')
        .eq('doctor_id', doctorId)
        .gt('start_time', new Date().toISOString())
        .lt('start_time', threeDaysLater.toISOString())
        .order('start_time');

      if (sl) {
        setSlots(sl as Slot[]);
        const dates = [...new Set((sl as Slot[]).map((s) => getLocalDateKey(new Date(s.start_time))))];
        if (dates.length > 0) setSelectedDate(dates[0]);
      }

      setLoading(false);
    })();
  }, [doctorId, facilityId]);

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center max-w-md">
          <AlertCircle size={40} className="mx-auto text-amber-400 mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Sign In Required</h2>
          <p className="text-gray-500 mb-6">You need to create a free account to book a slot. It only takes a minute.</p>
          <div className="flex flex-col gap-3">
            <button onClick={() => navigate({ name: 'auth', mode: 'signup', role: 'patient' })} className="bg-gradient-to-r from-amber-400 to-yellow-500 text-white font-semibold py-3 rounded-xl hover:shadow-lg transition-all">
              Sign Up Free
            </button>
            <button onClick={() => navigate({ name: 'auth', mode: 'signin' })} className="text-amber-600 font-medium py-2">
              Already have an account? Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 size={24} className="animate-spin text-amber-400" />
      </div>
    );
  }

  if (!doctor || !facility) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 mb-4">Doctor or facility not found.</p>
          <button onClick={() => navigate({ name: 'facilities' })} className="text-amber-600 font-medium">Back to facilities</button>
        </div>
      </div>
    );
  }

  const dates = [...new Set(slots.map((s) => getLocalDateKey(new Date(s.start_time))))];
  const daySlots = slots.filter((s) => getLocalDateKey(new Date(s.start_time)) === selectedDate);
  const openSlots = daySlots.filter((s) => s.status === 'open');

  const handleBook = async () => {
    if (!selectedSlot || !user) return;
    setBooking(true);
    setError(null);

    const { data: existing } = await supabase
      .from('bookings')
      .select('id')
      .eq('slot_id', selectedSlot.id)
      .maybeSingle();

    if (existing) {
      setError('This slot was just booked by someone else. Please pick another slot.');
      setBooking(false);
      return;
    }

    const code = generateBookingCode();
    const { data: booking, error: bookErr } = await supabase
      .from('bookings')
      .insert({
        slot_id: selectedSlot.id,
        patient_id: user.id,
        facility_id: facility.id,
        doctor_id: doctor.id,
        booking_code: code,
        status: 'confirmed',
      })
      .select()
      .single();

    if (bookErr || !booking) {
      setError(bookErr?.message ?? 'Failed to create booking. Please try again.');
      setBooking(false);
      return;
    }

    await supabase.from('slots').update({ status: 'booked' }).eq('id', selectedSlot.id);

    setBooking(false);
    navigate({ name: 'ticket', bookingId: booking.id });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-amber-50 to-yellow-50 border-b border-amber-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
          <button onClick={() => navigate({ name: 'facility', id: facility.id })} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-amber-600 mb-6 transition-colors">
            <ArrowLeft size={16} /> Back to {facility.name}
          </button>

          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-100 to-yellow-200 flex items-center justify-center text-amber-600 shrink-0">
              <GraduationCap size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{doctor.name}</h1>
              <p className="text-amber-600 font-medium">{doctor.specialization}</p>
              <p className="text-sm text-gray-400 mt-1">{doctor.qualification}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Date selector */}
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-gray-500 mb-3 flex items-center gap-2">
            <Calendar size={16} /> Select a Date
          </h2>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {dates.map((date) => {
              const d = new Date(date + 'T00:00:00');
              const isToday = date === getLocalDateKey(new Date());
              const count = slots.filter((s) => getLocalDateKey(new Date(s.start_time)) === date && s.status === 'open').length;
              return (
                <button
                  key={date}
                  onClick={() => { setSelectedDate(date); setSelectedSlot(null); }}
                  className={`shrink-0 px-5 py-3 rounded-xl border-2 transition-all text-center min-w-[100px] ${
                    selectedDate === date ? 'border-amber-400 bg-amber-50' : 'border-gray-200 bg-white hover:border-amber-200'
                  }`}
                >
                  <div className="text-xs text-gray-400">{isToday ? 'Today' : d.toLocaleDateString('en-IN', { weekday: 'short' })}</div>
                  <div className="font-bold text-gray-900">{d.getDate()} {d.toLocaleDateString('en-IN', { month: 'short' })}</div>
                  <div className="text-xs text-green-600 mt-1">{count} open</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Slots grid */}
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-gray-500 mb-3 flex items-center gap-2">
            <Clock size={16} /> Available 15-Minute Slots
          </h2>
          {openSlots.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-100 p-8 text-center text-gray-400">
              No open slots on this date. Try another date.
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {daySlots.map((slot) => {
                const isOpen = slot.status === 'open';
                const isSelected = selectedSlot?.id === slot.id;
                return (
                  <button
                    key={slot.id}
                    disabled={!isOpen}
                    onClick={() => setSelectedSlot(slot)}
                    className={`py-3 rounded-xl text-sm font-medium transition-all ${
                      isSelected
                        ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-white shadow-md'
                        : isOpen
                        ? 'bg-white border-2 border-gray-200 text-gray-700 hover:border-amber-300'
                        : 'bg-gray-50 border-2 border-gray-100 text-gray-300 cursor-not-allowed line-through'
                    }`}
                  >
                    {formatTime(slot.start_time)}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Booking summary */}
        {selectedSlot && (
          <div className="bg-white rounded-2xl shadow-sm border-2 border-amber-200 p-6 sticky bottom-4">
            {error && (
              <div className="flex items-center gap-2 bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl mb-4">
                <AlertCircle size={16} /> {error}
              </div>
            )}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-500">
                  <CheckCircle2 size={24} />
                </div>
                <div>
                  <div className="font-bold text-gray-900">{formatDate(selectedSlot.start_time)}</div>
                  <div className="text-sm text-gray-500">
                    {formatTime(selectedSlot.start_time)} – {formatTime(selectedSlot.end_time)} (15 min)
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-xs text-gray-400">Total</div>
                  <div className="text-xl font-bold text-amber-600">{formatINR(facility.slot_price)}</div>
                </div>
                <button
                  onClick={handleBook}
                  disabled={booking}
                  className="bg-gradient-to-r from-amber-400 to-yellow-500 text-white font-semibold px-6 py-3 rounded-xl hover:shadow-lg transition-all disabled:opacity-50 flex items-center gap-2"
                >
                  {booking ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle2 size={18} />}
                  {booking ? 'Booking...' : 'Confirm Booking'}
                </button>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-3">
              Booking as {profile?.full_name}. A unique ticket code will be generated with a countdown timer.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
