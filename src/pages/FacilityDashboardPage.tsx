import { useEffect, useState, useRef } from 'react';
import {
  LayoutDashboard, Stethoscope, Calendar, Wrench, Ticket, Plus, Trash2, Edit2, X,
  BedDouble, Loader2, AlertCircle, Building2, GraduationCap, Clock, CheckCircle2,
  ImageIcon, Upload,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { FACILITY_LABELS, formatINR, formatTime, formatDate, getLocalDateKey } from '@/lib/constants';
import { navigate } from '@/lib/router';
import { Modal } from '@/components/Modal';
import { StarRating } from '@/components/StarRating';
import type { Facility, Doctor, Equipment, Slot, Booking, FacilityPhoto } from '@/lib/types';

type Tab = 'overview' | 'doctors' | 'schedule' | 'resources' | 'bookings' | 'photos';

export function FacilityDashboardPage() {
  const { user, profile } = useAuth();
  const [facility, setFacility] = useState<Facility | null>(null);
  const [tab, setTab] = useState<Tab>('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    (async () => {
      const { data } = await supabase
        .from('facilities')
        .select('*')
        .eq('manager_id', user.id)
        .maybeSingle();
      if (data) setFacility(data as Facility);
      setLoading(false);
    })();
  }, [user]);

  if (!user || profile?.role !== 'facility_manager') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center px-4 transition-colors duration-300">
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-8 text-center max-w-md">
          <AlertCircle size={40} className="mx-auto text-amber-400 mb-4" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Facility Manager Access</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">Sign in with a facility manager account to access the dashboard.</p>
          <button onClick={() => navigate({ name: 'auth', mode: 'signin' })} className="bg-gradient-to-r from-amber-400 to-yellow-500 text-white font-semibold px-6 py-3 rounded-xl hover:shadow-lg transition-all">
            Sign In
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center transition-colors duration-300">
        <Loader2 size={24} className="animate-spin text-amber-400" />
      </div>
    );
  }

  if (!facility) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center px-4 transition-colors duration-300">
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-8 text-center max-w-md">
          <Building2 size={40} className="mx-auto text-amber-400 mb-4" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No Facility Registered</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">Register your healthcare facility to start managing doctors and slots.</p>
          <button onClick={() => navigate({ name: 'register-facility' })} className="bg-gradient-to-r from-amber-400 to-yellow-500 text-white font-semibold px-6 py-3 rounded-xl hover:shadow-lg transition-all">
            Register Facility
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
      <div className="bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-gray-900 dark:to-amber-950/20 border-b border-amber-100 dark:border-gray-800 transition-colors duration-300">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center text-white shadow-md">
              <Building2 size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{facility.name}</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">{FACILITY_LABELS[facility.type]} · {facility.city}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex gap-1 overflow-x-auto mb-6 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-1 transition-colors duration-300">
          {([
            { id: 'overview' as Tab, label: 'Overview', icon: <LayoutDashboard size={16} /> },
            { id: 'doctors' as Tab, label: 'Doctors', icon: <Stethoscope size={16} /> },
            { id: 'schedule' as Tab, label: 'Schedules', icon: <Calendar size={16} /> },
            { id: 'resources' as Tab, label: 'Resources', icon: <Wrench size={16} /> },
            { id: 'photos' as Tab, label: 'Photos', icon: <ImageIcon size={16} /> },
            { id: 'bookings' as Tab, label: 'Bookings', icon: <Ticket size={16} /> },
          ]).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all shrink-0 ${
                tab === t.id ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-white' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'overview' && <OverviewTab facility={facility} />}
        {tab === 'doctors' && <DoctorsTab facility={facility} />}
        {tab === 'schedule' && <ScheduleTab facility={facility} />}
        {tab === 'resources' && <ResourcesTab facility={facility} />}
        {tab === 'photos' && <PhotosTab facility={facility} />}
        {tab === 'bookings' && <BookingsTab facility={facility} />}
      </div>
    </div>
  );
}

function OverviewTab({ facility }: { facility: Facility }) {
  const [stats, setStats] = useState({ doctors: 0, openSlots: 0, bookings: 0, equipment: 0 });

  useEffect(() => {
    (async () => {
      const [{ count: d }, { count: s }, { count: b }, { count: e }] = await Promise.all([
        supabase.from('doctors').select('*', { count: 'exact', head: true }).eq('facility_id', facility.id),
        supabase.from('slots').select('*', { count: 'exact', head: true }).eq('facility_id', facility.id).eq('status', 'open').gt('start_time', new Date().toISOString()),
        supabase.from('bookings').select('*', { count: 'exact', head: true }).eq('facility_id', facility.id).eq('status', 'confirmed'),
        supabase.from('equipment').select('*', { count: 'exact', head: true }).eq('facility_id', facility.id),
      ]);
      setStats({ doctors: d ?? 0, openSlots: s ?? 0, bookings: b ?? 0, equipment: e ?? 0 });
    })();
  }, [facility.id]);

  const cards = [
    { label: 'Doctors', value: stats.doctors, icon: <Stethoscope size={20} />, color: 'text-amber-500 bg-amber-50 dark:text-amber-400 dark:bg-amber-900/30' },
    { label: 'Open Slots', value: stats.openSlots, icon: <Clock size={20} />, color: 'text-green-500 bg-green-50 dark:text-green-400 dark:bg-green-900/30' },
    { label: 'Active Bookings', value: stats.bookings, icon: <Ticket size={20} />, color: 'text-sky-500 bg-sky-50 dark:text-sky-400 dark:bg-sky-900/30' },
    { label: 'Equipment Items', value: stats.equipment, icon: <Wrench size={20} />, color: 'text-purple-500 bg-purple-50 dark:text-purple-400 dark:bg-purple-900/30' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c, idx) => (
          <div
            key={c.label}
            className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 hover:shadow-md transition-all animate-fade-in-up"
            style={{ animationDelay: `${idx * 60}ms`, animationFillMode: 'backwards' }}
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${c.color}`}>{c.icon}</div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{c.value}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 transition-colors duration-300">
          <div className="flex items-center gap-3 mb-3">
            <BedDouble size={20} className="text-amber-500 dark:text-amber-400" />
            <h3 className="font-bold text-gray-900 dark:text-white">Bed Status</h3>
          </div>
          <div className="flex items-end gap-2 mb-3">
            <span className="text-3xl font-bold text-gray-900 dark:text-white">{facility.available_beds}</span>
            <span className="text-lg text-gray-400 dark:text-gray-500">/ {facility.total_beds} available</span>
          </div>
          <div className="w-full h-2.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
            <div className="h-full bg-green-400 rounded-full transition-all duration-500" style={{ width: `${facility.total_beds > 0 ? (facility.available_beds / facility.total_beds) * 100 : 0}%` }} />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 transition-colors duration-300">
          <div className="flex items-center gap-3 mb-3">
            <Clock size={20} className="text-amber-500 dark:text-amber-400" />
            <h3 className="font-bold text-gray-900 dark:text-white">Slot Pricing</h3>
          </div>
          <div className="text-3xl font-bold text-amber-600 dark:text-amber-400 mb-1">{formatINR(facility.slot_price)}</div>
          <p className="text-sm text-gray-500 dark:text-gray-400">Per 15-minute consultation</p>
        </div>
      </div>
    </div>
  );
}

function DoctorsTab({ facility }: { facility: Facility }) {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Doctor | null>(null);
  const [name, setName] = useState('');
  const [qualification, setQualification] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [bio, setBio] = useState('');

  const load = async () => {
    const { data } = await supabase.from('doctors').select('*').eq('facility_id', facility.id).order('created_at');
    setDoctors((data as Doctor[]) ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, [facility.id]);

  const openAdd = () => {
    setEditing(null);
    setName(''); setQualification(''); setSpecialization(''); setBio('');
    setModalOpen(true);
  };

  const openEdit = (doc: Doctor) => {
    setEditing(doc);
    setName(doc.name); setQualification(doc.qualification); setSpecialization(doc.specialization); setBio(doc.bio);
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (editing) {
      await supabase.from('doctors').update({ name, qualification, specialization, bio }).eq('id', editing.id);
    } else {
      await supabase.from('doctors').insert({ facility_id: facility.id, name, qualification, specialization, bio });
    }
    setModalOpen(false);
    load();
  };

  const handleDelete = async (id: string) => {
    await supabase.from('doctors').delete().eq('id', id);
    load();
  };

  if (loading) return <div className="text-center py-12 text-gray-400 dark:text-gray-500">Loading doctors...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">Doctors at {facility.name}</h2>
        <button onClick={openAdd} className="flex items-center gap-2 bg-gradient-to-r from-amber-400 to-yellow-500 text-white text-sm font-semibold px-4 py-2.5 rounded-xl hover:shadow-lg transition-all">
          <Plus size={16} /> Add Doctor
        </button>
      </div>

      {doctors.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-12 text-center">
          <Stethoscope size={40} className="mx-auto text-gray-200 dark:text-gray-700 mb-3" />
          <p className="text-gray-400 dark:text-gray-500 mb-4">No doctors added yet.</p>
          <button onClick={openAdd} className="text-amber-600 dark:text-amber-400 font-medium">Add your first doctor</button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {doctors.map((doc, idx) => (
            <div
              key={doc.id}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 hover:shadow-md transition-all animate-fade-in-up"
              style={{ animationDelay: `${idx * 60}ms`, animationFillMode: 'backwards' }}
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-100 to-yellow-200 dark:from-amber-900/40 dark:to-yellow-900/40 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
                  <GraduationCap size={22} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-900 dark:text-white">{doc.name}</h3>
                  <p className="text-sm text-amber-600 dark:text-amber-400">{doc.specialization}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{doc.qualification}</p>
                  {doc.bio && <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 line-clamp-2">{doc.bio}</p>}
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(doc)} className="w-8 h-8 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-400 hover:text-amber-600 flex items-center justify-center transition-colors">
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => handleDelete(doc.id)} className="w-8 h-8 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-400 hover:text-red-500 flex items-center justify-center transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Doctor' : 'Add Doctor'}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Dr. John Doe" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:border-amber-400 focus:ring-2 focus:ring-amber-100 dark:focus:ring-amber-900/30 outline-none text-sm transition-colors" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Qualification</label>
            <input value={qualification} onChange={(e) => setQualification(e.target.value)} placeholder="MBBS, MD - Cardiology" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:border-amber-400 focus:ring-2 focus:ring-amber-100 dark:focus:ring-amber-900/30 outline-none text-sm transition-colors" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Specialization</label>
            <input value={specialization} onChange={(e) => setSpecialization(e.target.value)} placeholder="Cardiologist" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:border-amber-400 focus:ring-2 focus:ring-amber-100 dark:focus:ring-amber-900/30 outline-none text-sm transition-colors" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Bio (optional)</label>
            <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} placeholder="Brief description..." className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:border-amber-400 focus:ring-2 focus:ring-amber-100 dark:focus:ring-amber-900/30 outline-none text-sm resize-none transition-colors" />
          </div>
          <button onClick={handleSave} disabled={!name || !qualification || !specialization} className="w-full bg-gradient-to-r from-amber-400 to-yellow-500 text-white font-semibold py-3 rounded-xl hover:shadow-lg transition-all disabled:opacity-50">
            {editing ? 'Save Changes' : 'Add Doctor'}
          </button>
        </div>
      </Modal>
    </div>
  );
}

function ScheduleTab({ facility }: { facility: Facility }) {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<string>('');
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [genDate, setGenDate] = useState('');
  const [genStart, setGenStart] = useState('09:00');
  const [genEnd, setGenEnd] = useState('17:00');
  const [generating, setGenerating] = useState(false);
  const [scheduleError, setScheduleError] = useState<string | null>(null);
  const [scheduleNotice, setScheduleNotice] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('doctors').select('*').eq('facility_id', facility.id).order('created_at');
      setDoctors((data as Doctor[]) ?? []);
      if (data && data.length > 0) setSelectedDoctor(data[0].id);
      setLoading(false);
    })();
  }, [facility.id]);

  const loadSlots = async (docId: string) => {
    const threeDaysLater = new Date();
    threeDaysLater.setDate(threeDaysLater.getDate() + 3);
    const { data, error: queryError } = await supabase
      .from('slots')
      .select('*')
      .eq('doctor_id', docId)
      .gt('start_time', new Date().toISOString())
      .lt('start_time', threeDaysLater.toISOString())
      .order('start_time');
    if (queryError) {
      setScheduleError(queryError.message);
      return;
    }
    setSlots((data as Slot[]) ?? []);
  };

  useEffect(() => {
    if (selectedDoctor) loadSlots(selectedDoctor);
  }, [selectedDoctor]);

  const handleGenerate = async () => {
    if (!selectedDoctor || !genDate) return;
    setGenerating(true);
    setScheduleError(null);
    setScheduleNotice(null);

    const [sh, sm] = genStart.split(':').map(Number);
    const [eh, em] = genEnd.split(':').map(Number);

    const dayStart = new Date(genDate + 'T00:00:00');
    dayStart.setHours(sh, sm, 0, 0);
    const dayEnd = new Date(dayStart);
    dayEnd.setHours(eh, em, 0, 0);

    if (dayEnd <= dayStart) {
      setScheduleError('End time must be later than start time.');
      setGenerating(false);
      return;
    }

    const nextDay = new Date(genDate + 'T00:00:00');
    nextDay.setDate(nextDay.getDate() + 1);
    const { data: existingSlots, error: existingSlotsError } = await supabase
      .from('slots')
      .select('start_time')
      .eq('doctor_id', selectedDoctor)
      .gte('start_time', new Date(genDate + 'T00:00:00').toISOString())
      .lt('start_time', nextDay.toISOString());

    if (existingSlotsError || !existingSlots) {
      setScheduleError(existingSlotsError?.message ?? 'Could not check the existing schedule. Please try again.');
      setGenerating(false);
      return;
    }

    const existingTimes = new Set(
      (existingSlots ?? []).map((s: { start_time: string }) => new Date(s.start_time).getTime())
    );

    const newSlots: { doctor_id: string; facility_id: string; start_time: string; end_time: string; status: string }[] = [];
    const now = Date.now();
    let current = new Date(dayStart);
    while (current < dayEnd) {
      const endTime = new Date(current.getTime() + 15 * 60 * 1000);
      if (endTime > dayEnd) break;
      const currentMs = current.getTime();
      if (!existingTimes.has(currentMs) && currentMs > now) {
        newSlots.push({
          doctor_id: selectedDoctor,
          facility_id: facility.id,
          start_time: current.toISOString(),
          end_time: endTime.toISOString(),
          status: 'open',
        });
      }
      current = endTime;
    }

    if (newSlots.length > 0) {
      const { error: insertError } = await supabase.from('slots').insert(newSlots);
      if (insertError) {
        setScheduleError(insertError.message);
      } else {
        await loadSlots(selectedDoctor);
        setScheduleNotice(`Generated ${newSlots.length} ${newSlots.length === 1 ? 'slot' : 'slots'}.`);
      }
    } else {
      setScheduleNotice('No new future slots to add for that time range.');
    }

    setGenerating(false);
  };

  const handleDeleteSlot = async (id: string) => {
    const { error: deleteError } = await supabase.from('slots').delete().eq('id', id);
    if (deleteError) {
      setScheduleError(deleteError.message);
      return;
    }
    setSlots(slots.filter((s) => s.id !== id));
  };

  if (loading) return <div className="text-center py-12 text-gray-400 dark:text-gray-500">Loading schedules...</div>;

  if (doctors.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-12 text-center">
        <Calendar size={40} className="mx-auto text-gray-200 dark:text-gray-700 mb-3" />
        <p className="text-gray-400 dark:text-gray-500">Add doctors first to manage their schedules.</p>
      </div>
    );
  }

  const slotsByDate: Record<string, Slot[]> = {};
  slots.forEach((s) => {
    const date = getLocalDateKey(new Date(s.start_time));
    if (!slotsByDate[date]) slotsByDate[date] = [];
    slotsByDate[date].push(s);
  });

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 transition-colors duration-300">
        <h3 className="font-bold text-gray-900 dark:text-white mb-4">Generate 15-Min Slots</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Doctor</label>
            <select value={selectedDoctor} onChange={(e) => setSelectedDoctor(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm outline-none focus:border-amber-400 transition-colors">
              {doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Date</label>
            <input type="date" value={genDate} onChange={(e) => setGenDate(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm outline-none focus:border-amber-400 transition-colors" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Start Time</label>
            <input type="time" value={genStart} onChange={(e) => setGenStart(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm outline-none focus:border-amber-400 transition-colors" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">End Time</label>
            <input type="time" value={genEnd} onChange={(e) => setGenEnd(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm outline-none focus:border-amber-400 transition-colors" />
          </div>
          <div className="flex items-end">
            <button onClick={handleGenerate} disabled={!selectedDoctor || !genDate || generating} className="w-full bg-gradient-to-r from-amber-400 to-yellow-500 text-white text-sm font-semibold py-2 rounded-lg hover:shadow-md transition-all disabled:opacity-50 flex items-center justify-center gap-2">
              {generating ? <Loader2 size={14} className="animate-spin" /> : null}
              {generating ? 'Generating...' : 'Generate'}
            </button>
          </div>
        </div>
        {scheduleError && (
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400" role="alert">
            <AlertCircle size={16} /> {scheduleError}
          </div>
        )}
        {scheduleNotice && !scheduleError && (
          <p className="mt-4 text-sm text-gray-600 dark:text-gray-300" role="status">{scheduleNotice}</p>
        )}
      </div>

      <div className="space-y-4">
        {Object.entries(slotsByDate).map(([date, daySlots]) => (
          <div key={date} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 transition-colors duration-300">
            <div className="font-semibold text-gray-900 dark:text-white mb-3">{formatDate(date + 'T00:00:00')}</div>
            <div className="flex flex-wrap gap-2">
              {daySlots.map((slot) => (
                <div
                  key={slot.id}
                  className={`group flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    slot.status === 'open' ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800' : 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 border border-gray-200 dark:border-gray-700'
                  }`}
                >
                  <Clock size={12} />
                  {formatTime(slot.start_time)}
                  {slot.status === 'booked' && <span className="text-xs bg-gray-200 dark:bg-gray-700 px-1.5 rounded">Booked</span>}
                  {slot.status === 'open' && (
                    <button onClick={() => handleDeleteSlot(slot.id)} className="text-gray-300 dark:text-gray-600 hover:text-red-500 transition-colors">
                      <X size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
        {slots.length === 0 && (
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-12 text-center text-gray-400 dark:text-gray-500">
            No slots generated yet. Use the form above to create 15-minute slots.
          </div>
        )}
      </div>
    </div>
  );
}

function ResourcesTab({ facility }: { facility: Facility }) {
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [beds, setBeds] = useState({ total: facility.total_beds, available: facility.available_beds });
  const [slotPrice, setSlotPrice] = useState(facility.slot_price);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Equipment | null>(null);
  const [eqName, setEqName] = useState('');
  const [eqQty, setEqQty] = useState(1);
  const [eqRating, setEqRating] = useState(3);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const { data } = await supabase.from('equipment').select('*').eq('facility_id', facility.id).order('created_at');
    setEquipment((data as Equipment[]) ?? []);
  };

  useEffect(() => { load(); }, [facility.id]);

  const handleSaveBeds = async () => {
    setSaving(true);
    await supabase.from('facilities').update({ total_beds: beds.total, available_beds: beds.available }).eq('id', facility.id);
    setSaving(false);
  };

  const handleSavePrice = async () => {
    setSaving(true);
    await supabase.from('facilities').update({ slot_price: slotPrice }).eq('id', facility.id);
    setSaving(false);
  };

  const openAddEq = () => { setEditing(null); setEqName(''); setEqQty(1); setEqRating(3); setModalOpen(true); };
  const openEditEq = (eq: Equipment) => { setEditing(eq); setEqName(eq.name); setEqQty(eq.quantity); setEqRating(eq.quality_rating); setModalOpen(true); };

  const handleSaveEq = async () => {
    if (editing) {
      await supabase.from('equipment').update({ name: eqName, quantity: eqQty, quality_rating: eqRating }).eq('id', editing.id);
    } else {
      await supabase.from('equipment').insert({ facility_id: facility.id, name: eqName, quantity: eqQty, quality_rating: eqRating });
    }
    setModalOpen(false);
    load();
  };

  const handleDeleteEq = async (id: string) => {
    await supabase.from('equipment').delete().eq('id', id);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 transition-colors duration-300">
          <div className="flex items-center gap-3 mb-4">
            <BedDouble size={20} className="text-amber-500 dark:text-amber-400" />
            <h3 className="font-bold text-gray-900 dark:text-white">Bed Management</h3>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Total Beds</label>
              <input type="number" value={beds.total} onChange={(e) => setBeds({ ...beds, total: Number(e.target.value) || 0 })} className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm outline-none focus:border-amber-400 transition-colors" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Available</label>
              <input type="number" value={beds.available} onChange={(e) => setBeds({ ...beds, available: Number(e.target.value) || 0 })} className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm outline-none focus:border-amber-400 transition-colors" />
            </div>
          </div>
          <button onClick={handleSaveBeds} disabled={saving} className="w-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm font-medium py-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-all">
            {saving ? 'Saving...' : 'Save Beds'}
          </button>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 transition-colors duration-300">
          <div className="flex items-center gap-3 mb-4">
            <Clock size={20} className="text-amber-500 dark:text-amber-400" />
            <h3 className="font-bold text-gray-900 dark:text-white">Slot Pricing</h3>
          </div>
          <div className="mb-4">
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Price per 15-min slot (₹)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₹</span>
              <input type="number" value={slotPrice} onChange={(e) => setSlotPrice(Number(e.target.value) || 0)} className="w-full pl-8 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm outline-none focus:border-amber-400 transition-colors" />
            </div>
          </div>
          <button onClick={handleSavePrice} disabled={saving} className="w-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm font-medium py-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-all">
            {saving ? 'Saving...' : 'Save Price'}
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 transition-colors duration-300">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Wrench size={20} className="text-amber-500 dark:text-amber-400" />
            <h3 className="font-bold text-gray-900 dark:text-white">Medical Equipment</h3>
          </div>
          <button onClick={openAddEq} className="flex items-center gap-1.5 text-sm font-semibold text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300">
            <Plus size={16} /> Add
          </button>
        </div>

        {equipment.length === 0 ? (
          <p className="text-center text-gray-400 dark:text-gray-500 py-8">No equipment added yet.</p>
        ) : (
          <div className="space-y-2">
            {equipment.map((eq) => (
              <div key={eq.id} className="flex items-center justify-between gap-3 py-3 border-b border-gray-50 dark:border-gray-800 last:border-0">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900 dark:text-white truncate">{eq.name}</div>
                  <div className="text-xs text-gray-400 dark:text-gray-500">{eq.quantity} unit{eq.quantity > 1 ? 's' : ''}</div>
                </div>
                <StarRating rating={eq.quality_rating} size={14} />
                <div className="flex gap-1">
                  <button onClick={() => openEditEq(eq)} className="w-8 h-8 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-400 hover:text-amber-600 flex items-center justify-center transition-colors">
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => handleDeleteEq(eq.id)} className="w-8 h-8 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-400 hover:text-red-500 flex items-center justify-center transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Equipment' : 'Add Equipment'}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Equipment Name</label>
            <input value={eqName} onChange={(e) => setEqName(e.target.value)} placeholder="e.g. X-Ray Machine" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:border-amber-400 focus:ring-2 focus:ring-amber-100 dark:focus:ring-amber-900/30 outline-none text-sm transition-colors" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Quantity</label>
              <input type="number" min={1} value={eqQty} onChange={(e) => setEqQty(Number(e.target.value) || 1)} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:border-amber-400 focus:ring-2 focus:ring-amber-100 dark:focus:ring-amber-900/30 outline-none text-sm transition-colors" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Quality Rating</label>
              <div className="flex items-center gap-2 py-2.5">
                <input type="range" min={1} max={5} value={eqRating} onChange={(e) => setEqRating(Number(e.target.value))} className="flex-1 accent-amber-400" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 w-12">{eqRating}/5</span>
              </div>
            </div>
          </div>
          <button onClick={handleSaveEq} disabled={!eqName} className="w-full bg-gradient-to-r from-amber-400 to-yellow-500 text-white font-semibold py-3 rounded-xl hover:shadow-lg transition-all disabled:opacity-50">
            {editing ? 'Save Changes' : 'Add Equipment'}
          </button>
        </div>
      </Modal>
    </div>
  );
}

function PhotosTab({ facility }: { facility: Facility }) {
  const [photos, setPhotos] = useState<FacilityPhoto[]>([]);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [category, setCategory] = useState<'campus' | 'rooms'>('campus');
  const [caption, setCaption] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [deletingPhotoId, setDeletingPhotoId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    setLoading(true);
    const { data, error: queryError } = await supabase
      .from('facility_photos')
      .select('*')
      .eq('facility_id', facility.id)
      .order('category, created_at');

    if (queryError || !data) {
      setError(queryError?.message ?? 'Could not load facility photos. Please try again.');
      setLoading(false);
      return;
    }

    const photoList = data as FacilityPhoto[];
    setPhotos(photoList);
    const urlMap: Record<string, string> = {};
    for (const photo of photoList) {
      const { data: urlData, error: urlError } = await supabase.storage
        .from('facility-photos')
        .createSignedUrl(photo.storage_path, 3600);
      if (urlData?.signedUrl) {
        urlMap[photo.id] = urlData.signedUrl;
      } else if (urlError) {
        setError(`Could not load a photo: ${urlError.message}`);
      }
    }
    setUrls(urlMap);
    setLoading(false);
  };

  useEffect(() => { load(); }, [facility.id]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('File too large. Maximum size is 5 MB.');
      e.target.value = '';
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Only JPG, PNG, and WebP images are allowed.');
      e.target.value = '';
      return;
    }

    setUploading(true);
    setError(null);

    const fileName = `${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '-')}`;
    const storagePath = `${facility.id}/${fileName}`;

    const { error: uploadErr } = await supabase.storage
      .from('facility-photos')
      .upload(storagePath, file);

    if (uploadErr) {
      setError(uploadErr.message);
      setUploading(false);
      return;
    }

    const { error: dbErr } = await supabase.from('facility_photos').insert({
      facility_id: facility.id,
      storage_path: storagePath,
      caption: caption.trim(),
      category,
    });

    if (dbErr) {
      const { error: cleanupError } = await supabase.storage.from('facility-photos').remove([storagePath]);
      setError(cleanupError
        ? `${dbErr.message} The uploaded file could not be cleaned up: ${cleanupError.message}`
        : dbErr.message);
      setUploading(false);
      return;
    }

    setCaption('');
    setUploading(false);
    if (fileRef.current) fileRef.current.value = '';
    await load();
  };

  const handleDelete = async (photo: FacilityPhoto) => {
    setDeletingPhotoId(photo.id);
    setError(null);
    const { error: storageError } = await supabase.storage.from('facility-photos').remove([photo.storage_path]);
    if (storageError) {
      setError(storageError.message);
      setDeletingPhotoId(null);
      return;
    }

    const { error: deleteError } = await supabase.from('facility_photos').delete().eq('id', photo.id);
    if (deleteError) {
      setError(deleteError.message);
      setDeletingPhotoId(null);
      await load();
      return;
    }

    setDeletingPhotoId(null);
    await load();
  };

  const campusPhotos = photos.filter((p) => p.category === 'campus');
  const roomPhotos = photos.filter((p) => p.category === 'rooms');

  const renderGroup = (label: string, group: FacilityPhoto[]) => (
    <div>
      <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">{label} ({group.length})</h3>
      {group.length === 0 ? (
        <p className="text-sm text-gray-400 dark:text-gray-500 mb-4">No photos in this category yet.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
          {group.map((photo, idx) => (
            <div
              key={photo.id}
              className="group relative aspect-video rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 animate-scale-in"
              style={{ animationDelay: `${idx * 50}ms`, animationFillMode: 'backwards' }}
            >
              {urls[photo.id] ? (
                <img src={urls[photo.id]} alt={photo.caption || label} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <ImageIcon size={24} />
                </div>
              )}
              {photo.caption && (
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2">
                  <p className="text-xs text-white truncate">{photo.caption}</p>
                </div>
              )}
              <button
                onClick={() => handleDelete(photo)}
                disabled={deletingPhotoId === photo.id}
                aria-label={`Delete ${photo.caption || label}`}
                className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500 disabled:opacity-50"
              >
                {deletingPhotoId === photo.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 transition-colors duration-300">
        <div className="flex items-center gap-3 mb-4">
          <Upload size={20} className="text-amber-500 dark:text-amber-400" />
          <h3 className="font-bold text-gray-900 dark:text-white">Upload a Photo</h3>
        </div>
        <div className="grid sm:grid-cols-3 gap-3 mb-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as 'campus' | 'rooms')}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm outline-none focus:border-amber-400 transition-colors"
            >
              <option value="campus">Campus</option>
              <option value="rooms">Rooms</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Caption (optional)</label>
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="e.g. Main entrance, ICU ward..."
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm outline-none focus:border-amber-400 transition-colors"
            />
          </div>
        </div>
        {error && (
          <div className="flex items-center gap-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm px-4 py-2.5 rounded-xl mb-3">
            <AlertCircle size={16} /> {error}
          </div>
        )}
        <label className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-8 cursor-pointer transition-all ${
          uploading ? 'border-amber-400 bg-amber-50 dark:bg-amber-900/10' : 'border-gray-200 dark:border-gray-700 hover:border-amber-300 dark:hover:border-amber-700'
        }`}>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleUpload} disabled={uploading} className="hidden" />
          {uploading ? (
            <Loader2 size={24} className="animate-spin text-amber-400 mb-2" />
          ) : (
            <Upload size={24} className="text-gray-400 dark:text-gray-500 mb-2" />
          )}
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {uploading ? 'Uploading...' : 'Click to select an image (JPG, PNG, WebP — max 5 MB)'}
          </span>
        </label>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 size={24} className="animate-spin text-amber-400" />
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 space-y-6 transition-colors duration-300">
          {renderGroup('Campus Photos', campusPhotos)}
          {renderGroup('Room Photos', roomPhotos)}
        </div>
      )}
    </div>
  );
}

function BookingsTab({ facility }: { facility: Facility }) {
  const [bookings, setBookings] = useState<(Booking & { slot: Slot; doctor: Doctor })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('bookings')
        .select(`*, slot:slots(*), doctor:doctors(*)`)
        .eq('facility_id', facility.id)
        .order('created_at', { ascending: false });
      setBookings((data as typeof bookings) ?? []);
      setLoading(false);
    })();
  }, [facility.id]);

  if (loading) return <div className="text-center py-12 text-gray-400 dark:text-gray-500">Loading bookings...</div>;

  return (
    <div>
      <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Patient Bookings</h2>
      {bookings.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-12 text-center">
          <Ticket size={40} className="mx-auto text-gray-200 dark:text-gray-700 mb-3" />
          <p className="text-gray-400 dark:text-gray-500">No bookings yet. Once patients book slots, they'll appear here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => (
            <div key={b.id} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-4 flex items-center gap-4 transition-colors duration-300">
              <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center text-amber-500 dark:text-amber-400 shrink-0">
                <Ticket size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-gray-900 dark:text-white text-sm">{b.doctor.name}</div>
                <div className="text-xs text-gray-400 dark:text-gray-500">{formatDate(b.slot.start_time)} at {formatTime(b.slot.start_time)}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-mono text-sm font-bold text-amber-600 dark:text-amber-400">{b.booking_code}</div>
                <div className="text-xs text-gray-400 dark:text-gray-500">{formatINR(facility.slot_price)}</div>
              </div>
              <div className={`text-xs font-medium px-3 py-1 rounded-full shrink-0 ${
                b.status === 'confirmed' ? 'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400' : b.status === 'completed' ? 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400' : 'bg-red-50 dark:bg-red-900/30 text-red-500 dark:text-red-400'
              }`}>
                {b.status}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
