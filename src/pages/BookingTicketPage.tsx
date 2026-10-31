import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Building2, GraduationCap, Clock, Calendar, Ticket, Phone, MapPin, AlertCircle, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatINR, formatDateTime, formatDate, formatTime } from '@/lib/constants';
import { CountdownTimer } from '@/components/CountdownTimer';
import { navigate } from '@/lib/router';
import type { Booking, Slot, Doctor, Facility } from '@/lib/types';

interface BookingTicketPageProps {
  bookingId: string;
}

export function BookingTicketPage({ bookingId }: BookingTicketPageProps) {
  const [booking, setBooking] = useState<(Booking & { slot: Slot; doctor: Doctor; facility: Facility }) | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('bookings')
        .select(`
          *,
          slot:slots(*),
          doctor:doctors(*),
          facility:facilities(*)
        `)
        .eq('id', bookingId)
        .maybeSingle();

      if (data) {
        setBooking(data as typeof booking);
      }
      setLoading(false);
    })();
  }, [bookingId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 size={24} className="animate-spin text-amber-400" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle size={40} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-400 mb-4">Booking not found.</p>
          <button onClick={() => navigate({ name: 'my-bookings' })} className="text-amber-600 font-medium">View My Bookings</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-yellow-50 to-white">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <button onClick={() => navigate({ name: 'facilities' })} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-amber-600 mb-6 transition-colors">
          <ArrowLeft size={16} /> Back to Facilities
        </button>

        {/* Success header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
            <CheckCircle2 size={36} className="text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Booking Confirmed!</h1>
          <p className="text-gray-500 mt-1">Your slot has been reserved. Save your booking code.</p>
        </div>

        {/* Ticket card */}
        <div className="bg-white rounded-3xl shadow-xl border border-amber-100 overflow-hidden mb-6">
          {/* Top stripe */}
          <div className="bg-gradient-to-r from-amber-400 to-yellow-500 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-white">
              <Ticket size={20} />
              <span className="font-bold">SLOT TICKET</span>
            </div>
            <div className="bg-white/20 backdrop-blur px-4 py-1.5 rounded-full">
              <span className="text-white font-mono font-bold text-sm">{booking.booking_code}</span>
            </div>
          </div>

          {/* Countdown */}
          <div className="px-6 py-8 bg-gradient-to-b from-amber-50/50 to-white border-b border-gray-100">
            <div className="text-center mb-2">
              <span className="text-sm text-gray-500">Your appointment starts in</span>
            </div>
            <CountdownTimer targetTime={booking.slot.start_time} />
          </div>

          {/* Details */}
          <div className="p-6 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-500 shrink-0">
                <Building2 size={22} />
              </div>
              <div>
                <div className="text-xs text-gray-400">Facility</div>
                <div className="font-bold text-gray-900">{booking.facility.name}</div>
                <div className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                  <MapPin size={12} /> {booking.facility.address}
                </div>
                <div className="text-sm text-gray-500 flex items-center gap-1">
                  <Phone size={12} /> {booking.facility.phone}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-500 shrink-0">
                <GraduationCap size={22} />
              </div>
              <div>
                <div className="text-xs text-gray-400">Doctor</div>
                <div className="font-bold text-gray-900">{booking.doctor.name}</div>
                <div className="text-sm text-amber-600">{booking.doctor.specialization}</div>
                <div className="text-xs text-gray-400">{booking.doctor.qualification}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1">
                  <Calendar size={12} /> Date
                </div>
                <div className="font-semibold text-gray-900 text-sm">{formatDate(booking.slot.start_time)}</div>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1">
                  <Clock size={12} /> Time
                </div>
                <div className="font-semibold text-gray-900 text-sm">
                  {formatTime(booking.slot.start_time)} – {formatTime(booking.slot.end_time)}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div>
                <div className="text-xs text-gray-400">Slot Fee</div>
                <div className="font-bold text-amber-600">{formatINR(booking.facility.slot_price)}</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-gray-400">Booked on</div>
                <div className="text-sm text-gray-600">{formatDateTime(booking.created_at)}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => navigate({ name: 'my-bookings' })}
            className="flex-1 bg-white border-2 border-gray-200 text-gray-700 font-medium py-3 rounded-xl hover:border-amber-300 transition-all"
          >
            View All My Bookings
          </button>
          <button
            onClick={() => navigate({ name: 'facilities' })}
            className="flex-1 bg-gradient-to-r from-amber-400 to-yellow-500 text-white font-semibold py-3 rounded-xl hover:shadow-lg transition-all"
          >
            Book Another Slot
          </button>
        </div>
      </div>
    </div>
  );
}
