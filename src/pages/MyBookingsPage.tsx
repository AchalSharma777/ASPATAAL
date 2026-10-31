import { useEffect, useState } from 'react';
import { CalendarClock, Building2, GraduationCap, Clock, Ticket, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { formatINR, formatTime, formatDate } from '@/lib/constants';
import { CountdownTimer } from '@/components/CountdownTimer';
import { navigate } from '@/lib/router';
import type { Booking, Slot, Doctor, Facility } from '@/lib/types';

type BookingWithDetails = Booking & { slot: Slot; doctor: Doctor; facility: Facility };

export function MyBookingsPage() {
  const { user, profile } = useAuth();
  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    (async () => {
      const { data } = await supabase
        .from('bookings')
        .select(`
          *,
          slot:slots(*),
          doctor:doctors(*),
          facility:facilities(*)
        `)
        .eq('patient_id', user.id)
        .order('created_at', { ascending: false });

      if (data) setBookings(data as BookingWithDetails[]);
      setLoading(false);
    })();
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center max-w-md">
          <CalendarClock size={40} className="mx-auto text-amber-400 mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Sign In to View Bookings</h2>
          <p className="text-gray-500 mb-6">Your slot tickets and countdown timers will appear here.</p>
          <button onClick={() => navigate({ name: 'auth', mode: 'signin' })} className="bg-gradient-to-r from-amber-400 to-yellow-500 text-white font-semibold px-6 py-3 rounded-xl hover:shadow-lg transition-all">
            Sign In
          </button>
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

  const activeBookings = bookings.filter((b) => b.status === 'confirmed' && new Date(b.slot.start_time) > new Date());
  const pastBookings = bookings.filter((b) => b.status !== 'confirmed' || new Date(b.slot.start_time) <= new Date());

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-amber-50 to-yellow-50 border-b border-amber-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
          <p className="text-gray-500 mt-1">Welcome back, {profile?.full_name}. Your slot tickets and countdowns are here.</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {bookings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <CalendarClock size={48} className="mx-auto text-gray-200 mb-4" />
            <h3 className="font-bold text-gray-900 mb-2">No bookings yet</h3>
            <p className="text-gray-400 mb-6">Find a facility and book your first slot in minutes.</p>
            <button onClick={() => navigate({ name: 'facilities' })} className="bg-gradient-to-r from-amber-400 to-yellow-500 text-white font-semibold px-6 py-3 rounded-xl hover:shadow-lg transition-all">
              Find Healthcare
            </button>
          </div>
        ) : (
          <>
            {/* Active bookings */}
            {activeBookings.length > 0 && (
              <section>
                <h2 className="text-lg font-bold text-gray-900 mb-4">Active Tickets</h2>
                <div className="space-y-4">
                  {activeBookings.map((b) => (
                    <BookingTicketCard key={b.id} booking={b} />
                  ))}
                </div>
              </section>
            )}

            {/* Past bookings */}
            {pastBookings.length > 0 && (
              <section>
                <h2 className="text-lg font-bold text-gray-400 mb-4">History</h2>
                <div className="space-y-3">
                  {pastBookings.map((b) => (
                    <div key={b.id} className="bg-white rounded-xl border border-gray-100 p-5 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 shrink-0">
                        <Ticket size={20} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-700 text-sm truncate">{b.doctor.name} — {b.doctor.specialization}</div>
                        <div className="text-xs text-gray-400">{b.facility.name} · {formatDate(b.slot.start_time)}</div>
                      </div>
                      <div className={`text-xs font-medium px-3 py-1 rounded-full ${
                        b.status === 'cancelled' ? 'bg-red-50 text-red-500' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {b.status === 'cancelled' ? 'Cancelled' : 'Completed'}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function BookingTicketCard({ booking }: { booking: BookingWithDetails }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-amber-100 overflow-hidden">
      <div className="bg-gradient-to-r from-amber-400 to-yellow-500 px-5 py-3 flex items-center justify-between">
        <span className="text-white font-mono font-bold text-sm">{booking.booking_code}</span>
        <span className="text-white/90 text-xs">Booking Code</span>
      </div>
      <div className="p-5">
        <div className="grid sm:grid-cols-[1fr_auto] gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Building2 size={16} className="text-amber-500" />
              <span className="text-sm font-medium text-gray-900">{booking.facility.name}</span>
            </div>
            <div className="flex items-center gap-3">
              <GraduationCap size={16} className="text-amber-500" />
              <span className="text-sm text-gray-600">{booking.doctor.name} — {booking.doctor.specialization}</span>
            </div>
            <div className="flex items-center gap-3">
              <Clock size={16} className="text-amber-500" />
              <span className="text-sm text-gray-600">{formatDate(booking.slot.start_time)} at {formatTime(booking.slot.start_time)}</span>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-xs text-gray-400 mb-1">Starts in</div>
            <div className="mb-3">
              <CountdownTimer targetTime={booking.slot.start_time} />
            </div>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between">
          <span className="text-sm font-bold text-amber-600">{formatINR(booking.facility.slot_price)}</span>
          <button
            onClick={() => navigate({ name: 'ticket', bookingId: booking.id })}
            className="flex items-center gap-1.5 text-sm font-medium text-amber-600 hover:text-amber-700"
          >
            View Ticket <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
