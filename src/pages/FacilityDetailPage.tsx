import { useEffect, useState } from 'react';
import { Building2, BedDouble, Stethoscope, Phone, MapPin, ArrowLeft, Clock, GraduationCap, Calendar, Activity, Wrench } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { FACILITY_LABELS, formatINR, formatTime, formatDate } from '@/lib/constants';
import { StarRating } from '@/components/StarRating';
import { FeedbackSection } from '@/components/FeedbackSection';
import { PhotoGallery } from '@/components/PhotoGallery';
import { navigate } from '@/lib/router';
import type { Facility, Doctor, Equipment, Slot } from '@/lib/types';

interface FacilityDetailPageProps {
  facilityId: string;
}

export function FacilityDetailPage({ facilityId }: FacilityDetailPageProps) {
  const [facility, setFacility] = useState<Facility | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [doctorSlots, setDoctorSlots] = useState<Record<string, Slot[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: fac } = await supabase
        .from('facilities')
        .select('*')
        .eq('id', facilityId)
        .maybeSingle();

      if (!fac) { setLoading(false); return; }
      setFacility(fac as Facility);

      const [{ data: docs }, { data: equip }] = await Promise.all([
        supabase.from('doctors').select('*').eq('facility_id', facilityId),
        supabase.from('equipment').select('*').eq('facility_id', facilityId),
      ]);

      setDoctors((docs as Doctor[]) ?? []);
      setEquipment((equip as Equipment[]) ?? []);

      if (docs && docs.length > 0) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 2);

        const { data: slots } = await supabase
          .from('slots')
          .select('*')
          .eq('facility_id', facilityId)
          .gt('start_time', new Date().toISOString())
          .lt('start_time', tomorrow.toISOString())
          .order('start_time');

        if (slots) {
          const byDoctor: Record<string, Slot[]> = {};
          (slots as Slot[]).forEach((s) => {
            if (!byDoctor[s.doctor_id]) byDoctor[s.doctor_id] = [];
            byDoctor[s.doctor_id].push(s);
          });
          setDoctorSlots(byDoctor);
        }
      }

      setLoading(false);
    })();
  }, [facilityId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center transition-colors duration-300">
        <div className="text-gray-400 dark:text-gray-500">Loading facility details...</div>
      </div>
    );
  }

  if (!facility) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center transition-colors duration-300">
        <div className="text-center">
          <p className="text-gray-400 text-lg mb-4">Facility not found.</p>
          <button onClick={() => navigate({ name: 'facilities' })} className="text-amber-600 dark:text-amber-400 font-medium">Back to listings</button>
        </div>
      </div>
    );
  }

  const bedOccupancy = facility.total_beds > 0
    ? Math.round(((facility.total_beds - facility.available_beds) / facility.total_beds) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
      {/* Header */}
      <div className="bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-gray-900 dark:to-amber-950/20 border-b border-amber-100 dark:border-gray-800 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <button onClick={() => navigate({ name: 'facilities' })} className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-amber-600 dark:hover:text-amber-400 mb-6 transition-colors">
            <ArrowLeft size={16} /> Back to Facilities
          </button>

          <div className="flex flex-col sm:flex-row gap-6">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center text-white shadow-lg shrink-0">
              <Building2 size={36} />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">{facility.name}</h1>
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <span className="text-sm font-medium px-3 py-1 rounded-full bg-white dark:bg-gray-800 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400">
                  {FACILITY_LABELS[facility.type]}
                </span>
                {facility.subscription_status === 'active' && (
                  <span className="text-sm font-medium px-3 py-1 rounded-full bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400">
                    Verified
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                <span className="flex items-center gap-1.5"><MapPin size={14} /> {facility.address}</span>
                <span className="flex items-center gap-1.5"><Phone size={14} /> {facility.phone}</span>
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-sm text-gray-400 dark:text-gray-500">Slot starting from</div>
              <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">{formatINR(facility.slot_price)}</div>
            </div>
          </div>

          {facility.description && (
            <p className="mt-6 text-gray-600 dark:text-gray-300 leading-relaxed max-w-3xl">{facility.description}</p>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Photo Gallery */}
        <PhotoGallery facilityId={facility.id} />

        {/* Resources */}
        <section className="grid md:grid-cols-2 gap-6">
          {/* Beds */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 transition-colors duration-300">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center text-amber-500 dark:text-amber-400">
                <BedDouble size={20} />
              </div>
              <h2 className="font-bold text-gray-900 dark:text-white">Bed Availability</h2>
            </div>
            <div className="flex items-end gap-4 mb-4">
              <div>
                <div className="text-3xl font-bold text-gray-900 dark:text-white">{facility.available_beds}</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Available</div>
              </div>
              <div className="text-2xl text-gray-300 dark:text-gray-600">/</div>
              <div>
                <div className="text-3xl font-bold text-gray-400 dark:text-gray-500">{facility.total_beds}</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Total</div>
              </div>
            </div>
            <div className="w-full h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  bedOccupancy > 80 ? 'bg-red-400' : bedOccupancy > 60 ? 'bg-amber-400' : 'bg-green-400'
                }`}
                style={{ width: `${100 - bedOccupancy}%` }}
              />
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">{100 - bedOccupancy}% of beds currently available</p>
          </div>

          {/* Equipment */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 transition-colors duration-300">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center text-amber-500 dark:text-amber-400">
                <Wrench size={20} />
              </div>
              <h2 className="font-bold text-gray-900 dark:text-white">Medical Equipment</h2>
            </div>
            {equipment.length === 0 ? (
              <p className="text-sm text-gray-400 dark:text-gray-500">No equipment data available.</p>
            ) : (
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {equipment.map((eq) => (
                  <div key={eq.id} className="flex items-center justify-between gap-3 py-2 border-b border-gray-50 dark:border-gray-800 last:border-0">
                    <div className="flex items-center gap-3 min-w-0">
                      <Activity size={16} className="text-gray-400 dark:text-gray-500 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-gray-900 dark:text-white truncate">{eq.name}</div>
                        <div className="text-xs text-gray-400 dark:text-gray-500">{eq.quantity} unit{eq.quantity > 1 ? 's' : ''}</div>
                      </div>
                    </div>
                    <StarRating rating={eq.quality_rating} size={14} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Doctors */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center text-amber-500 dark:text-amber-400">
              <Stethoscope size={20} />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Doctors & Real-Time Availability</h2>
          </div>

          {doctors.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-8 text-center text-gray-400 dark:text-gray-500">
              No doctors listed yet.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {doctors.map((doc, idx) => {
                const slots = doctorSlots[doc.id] ?? [];
                const openSlots = slots.filter((s) => s.status === 'open');
                const nextSlots = openSlots.slice(0, 6);

                return (
                  <div
                    key={doc.id}
                    className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden hover:shadow-lg transition-shadow animate-fade-in-up"
                    style={{ animationDelay: `${idx * 80}ms`, animationFillMode: 'backwards' }}
                  >
                    <div className="p-5">
                      <div className="flex items-start gap-4">
                        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-100 to-yellow-200 dark:from-amber-900/40 dark:to-yellow-900/40 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
                          <GraduationCap size={24} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-gray-900 dark:text-white">{doc.name}</h3>
                          <p className="text-sm text-amber-600 dark:text-amber-400 font-medium">{doc.specialization}</p>
                          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{doc.qualification}</p>
                          {doc.bio && <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 line-clamp-2">{doc.bio}</p>}
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t border-gray-50 dark:border-gray-800">
                        <div className="flex items-center justify-between mb-3">
                          <span className="flex items-center gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                            <Clock size={14} className="text-amber-500 dark:text-amber-400" />
                            Available Slots
                          </span>
                          <span className="text-xs font-medium text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30 px-2 py-0.5 rounded-full">
                            {openSlots.length} open
                          </span>
                        </div>

                        {nextSlots.length === 0 ? (
                          <p className="text-sm text-gray-400 dark:text-gray-500 mb-3">No open slots in the next 48 hours.</p>
                        ) : (
                          <div className="flex flex-wrap gap-2 mb-3">
                            {nextSlots.map((slot) => (
                              <button
                                key={slot.id}
                                onClick={() => navigate({ name: 'book', doctorId: doc.id, facilityId: facility.id })}
                                className="text-xs font-medium px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors"
                              >
                                {formatTime(slot.start_time)}
                              </button>
                            ))}
                          </div>
                        )}

                        <button
                          onClick={() => navigate({ name: 'book', doctorId: doc.id, facilityId: facility.id })}
                          className="w-full bg-gradient-to-r from-amber-400 to-yellow-500 text-white text-sm font-semibold py-2.5 rounded-xl hover:shadow-md transition-all flex items-center justify-center gap-2"
                        >
                          <Calendar size={16} />
                          View Full Schedule & Book
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Feedback / Reviews */}
        <FeedbackSection facilityId={facility.id} />
      </div>
    </div>
  );
}
