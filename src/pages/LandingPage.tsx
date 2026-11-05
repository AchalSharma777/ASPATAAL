import { Search, Building2, Stethoscope, CalendarClock, BedDouble, HeartPulse, ShieldCheck, Clock, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { navigate } from '@/lib/router';
import { FacilityCard } from '@/components/FacilityCard';
import type { Facility } from '@/lib/types';

export function LandingPage() {
  const [facilities, setFacilities] = useState<(Facility & { doctor_count: number; open_slots_count: number })[]>([]);

  useEffect(() => {
    (async () => {
      const { data: facs } = await supabase
        .from('facilities')
        .select('*')
        .eq('subscription_status', 'active')
        .limit(3);

      if (facs) {
        const enriched = await Promise.all(
          (facs as Facility[]).map(async (f) => {
            const [{ count: docCount }, { count: slotCount }] = await Promise.all([
              supabase.from('doctors').select('*', { count: 'exact', head: true }).eq('facility_id', f.id),
              supabase.from('slots').select('*', { count: 'exact', head: true }).eq('facility_id', f.id).eq('status', 'open').gt('start_time', new Date().toISOString()),
            ]);
            return { ...f, doctor_count: docCount ?? 0, open_slots_count: slotCount ?? 0 };
          })
        );
        setFacilities(enriched);
      }
    })();
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-amber-50 via-yellow-50 to-white">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-20 right-20 w-72 h-72 bg-amber-200 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-10 left-10 w-96 h-96 bg-yellow-200 rounded-full blur-3xl animate-float [animation-delay:1.2s]" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in-up">
              <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur px-4 py-2 rounded-full mb-6 border border-amber-200">
                <HeartPulse size={16} className="text-amber-500 dark:!bg-purple-500" />
                <span className="text-sm font-medium text-gray-700 dark:!text-gray-700">Real-time healthcare access</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
                Find the right doctor. <br />
                <span className="bg-gradient-to-r from-amber-500 to-yellow-500 bg-clip-text text-transparent">Book in 15 minutes.</span>
              </h1>
              <p className="text-lg text-gray-600 mb-8 max-w-lg leading-relaxed dark:!text-gray-700">
                Compare hospitals and clinics near you. See real-time bed availability, equipment quality, and doctor schedules. Book an instant slot with a countdown timer to your appointment.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => navigate({ name: 'facilities' })}
                  className="flex items-center justify-center gap-2 bg-gradient-to-r from-amber-400 to-yellow-500 text-white font-semibold px-8 py-3.5 rounded-full hover:shadow-xl hover:shadow-amber-200 transition-all"
                >
                  <Search size={18} />
                  Find Healthcare
                </button>
                <button
                  onClick={() => navigate({ name: 'auth', mode: 'signup', role: 'patient' })}
                  className="flex items-center justify-center gap-2 bg-white text-gray-700 font-semibold px-8 py-3.5 rounded-full border-2 border-gray-200 hover:border-amber-300 transition-all"
                >
                  Sign Up Free
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>

            <div className="relative animate-fade-in-up [animation-delay:150ms]">
              <div className="bg-white rounded-3xl shadow-2xl p-6 border border-amber-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center text-white">
                    <CalendarClock size={24} />
                  </div>
                  <div>
                    <div className="font-bold text-gray-900">Your Slot Ticket</div>
                    <div className="text-xs text-gray-500">Booking Code: ASP-4X7K2P</div>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-amber-400 to-yellow-500 rounded-2xl p-6 text-white text-center">
                  <div className="text-sm opacity-90 mb-1">Your appointment starts in</div>
                  <div className="text-4xl font-bold font-mono mb-2">02:45:30</div>
                  <div className="text-sm opacity-90">Dr. Meera Nair — Cardiologist</div>
                  <div className="text-xs opacity-75 mt-1">Apex Multi-Specialty Hospital</div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 rounded-xl p-3 text-center">
                    <Clock size={18} className="mx-auto text-amber-500 mb-1" />
                    <div className="text-xs text-gray-500">Duration</div>
                    <div className="font-bold text-sm text-gray-900">15 min</div>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3 text-center">
                    <ShieldCheck size={18} className="mx-auto text-green-500 mb-1" />
                    <div className="text-xs text-gray-500">Confirmed</div>
                    <div className="font-bold text-sm text-green-600">Booked</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="bg-white border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <StatCard icon={<Building2 />} value={facilities.length + '+'} label="Facilities" />
            <StatCard icon={<Stethoscope />} value="6+" label="Doctors" />
            <StatCard icon={<BedDouble />} value="700+" label="Total Beds" />
            <StatCard icon={<Clock />} value="15 min" label="Per Slot" />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 bg-gradient-to-b from-white to-amber-50/50 scroll-mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3 dark:!text-purple-500">How ASPATAAL Works</h2>
            <p className="text-gray-500 max-w-xl mx-auto dark:!text-gray-700">Three simple steps from finding a doctor to sitting in the consultation room.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <StepCard
              step={1}
              icon={<Search />}
              title="Compare Facilities"
              desc="Browse clinics and hospitals in your city. Compare beds, equipment quality, doctor qualifications, and slot prices side by side."
            />
            <StepCard
              step={2}
              icon={<CalendarClock />}
              title="Book a 15-Min Slot"
              desc="See real-time doctor schedules. Pick an open slot that works for you and confirm your booking instantly with a unique code."
            />
            <StepCard
              step={3}
              icon={<HeartPulse />}
              title="Get Your Ticket"
              desc="Receive a slot ticket with a live countdown timer showing exactly how long until your appointment begins."
            />
          </div>
        </div>
      </section>

      {/* Featured facilities */}
      {facilities.length > 0 && (
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-end justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Featured Facilities</h2>
                <p className="text-gray-500">Top-rated healthcare providers in your city</p>
              </div>
              <button
                onClick={() => navigate({ name: 'facilities' })}
                className="text-sm font-semibold text-amber-600 hover:text-amber-700 flex items-center gap-1"
              >
                View All <ArrowRight size={16} />
              </button>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {facilities.map((f) => (
                <FacilityCard key={f.id} facility={f} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* For facilities CTA */}
      <section className="py-20 bg-gradient-to-br from-amber-400 to-yellow-500">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Are you a healthcare facility?</h2>
          <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
            Join ASPATAAL to reach more patients, manage your doctor schedules online, and accept instant slot bookings. Subscription plans start at ₹5,000/month.
          </p>
          <div className="grid sm:grid-cols-3 gap-4 mb-8 max-w-2xl mx-auto">
            <div className="bg-white/20 backdrop-blur rounded-2xl p-5 text-white">
              <div className="text-2xl font-bold mb-1">₹5,000</div>
              <div className="text-sm opacity-90">Private Clinic / mo</div>
            </div>
            <div className="bg-white/20 backdrop-blur rounded-2xl p-5 text-white">
              <div className="text-2xl font-bold mb-1">₹20,000</div>
              <div className="text-sm opacity-90">Private Hospital / mo</div>
            </div>
            <div className="bg-white/20 backdrop-blur rounded-2xl p-5 text-white">
              <div className="text-2xl font-bold mb-1">₹30,000</div>
              <div className="text-sm opacity-90">Govt Hospital / mo</div>
            </div>
          </div>
          <button
            onClick={() => navigate({ name: 'auth', mode: 'signup', role: 'facility_manager' })}
            className="bg-white text-amber-600 font-bold px-8 py-3.5 rounded-full hover:shadow-xl transition-all"
          >
            Register Your Facility
          </button>
        </div>
      </section>

      {/* Why choose us */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Why Patients Choose ASPATAAL</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <FeatureCard
              icon={<Building2 />}
              title="Compare Side by Side"
              desc="Compare bed availability, medical equipment quality, and doctor qualifications across multiple facilities before deciding."
            />
            <FeatureCard
              icon={<Clock />}
              title="Real-Time Availability"
              desc="See live doctor schedules and slot availability. No phone calls, no waiting on hold. What you see is what's available right now."
            />
            <FeatureCard
              icon={<CheckCircle2 />}
              title="Instant Booking Ticket"
              desc="Get a unique booking code with a countdown timer to your appointment. Free for patients, always."
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function StatCard({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="text-center">
      <div className="w-12 h-12 mx-auto rounded-xl bg-amber-50 flex items-center justify-center text-amber-500 mb-2">
        {icon}
      </div>
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      <div className="text-sm text-gray-500">{label}</div>
    </div>
  );
}

function StepCard({ step, icon, title, desc }: { step: number; icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-lg transition-shadow">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center text-white">
          {icon}
        </div>
        <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-600 font-bold flex items-center justify-center text-sm">
          {step}
        </div>
      </div>
      <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100">
      <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-500 mb-4">
        {icon}
      </div>
      <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
    </div>
  );
}
