import { useEffect, useState } from 'react';
import { ArrowLeft, BedDouble, Stethoscope, Wrench, Clock, GraduationCap, Building2, Check, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { FACILITY_LABELS, formatINR } from '@/lib/constants';
import { StarRating } from '@/components/StarRating';
import { navigate } from '@/lib/router';
import type { Facility, Doctor, Equipment } from '@/lib/types';

interface ComparePageProps {
  ids: string[];
}

export function ComparePage({ ids }: ComparePageProps) {
  const [facilities, setFacilities] = useState<(Facility & { doctors: Doctor[]; equipment: Equipment[]; open_slots_count: number })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const results = await Promise.all(
        ids.map(async (id) => {
          const { data: fac } = await supabase.from('facilities').select('*').eq('id', id).maybeSingle();
          if (!fac) return null;

          const [{ data: docs }, { data: equip }, { count: slotCount }] = await Promise.all([
            supabase.from('doctors').select('*').eq('facility_id', id),
            supabase.from('equipment').select('*').eq('facility_id', id),
            supabase.from('slots').select('*', { count: 'exact', head: true }).eq('facility_id', id).eq('status', 'open').gt('start_time', new Date().toISOString()),
          ]);

          return { ...(fac as Facility), doctors: (docs as Doctor[]) ?? [], equipment: (equip as Equipment[]) ?? [], open_slots_count: slotCount ?? 0 };
        })
      );
      setFacilities(results.filter(Boolean) as typeof facilities);
      setLoading(false);
    })();
  }, [ids]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-400">Loading comparison...</div>
      </div>
    );
  }

  if (facilities.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 text-lg mb-4">No facilities to compare.</p>
          <button onClick={() => navigate({ name: 'facilities' })} className="text-amber-600 font-medium">Back to listings</button>
        </div>
      </div>
    );
  }

  const allEquipment = Array.from(new Set(facilities.flatMap((f) => f.equipment.map((e) => e.name)))).sort();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-amber-50 to-yellow-50 border-b border-amber-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <button onClick={() => navigate({ name: 'facilities' })} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-amber-600 mb-6 transition-colors">
            <ArrowLeft size={16} /> Back to Facilities
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Compare Facilities</h1>
          <p className="text-gray-500 mt-1">Side-by-side comparison of {facilities.length} facilities</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left p-5 text-sm font-semibold text-gray-400 w-48 shrink-0">Attribute</th>
                {facilities.map((f) => (
                  <th key={f.id} className="text-left p-5 min-w-[220px]">
                    <button onClick={() => navigate({ name: 'facility', id: f.id })} className="block">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center text-white shrink-0">
                          <Building2 size={20} />
                        </div>
                        <div className="text-left">
                          <div className="font-bold text-gray-900 text-sm leading-tight hover:text-amber-600 transition-colors">{f.name}</div>
                          <div className="text-xs text-gray-400">{FACILITY_LABELS[f.type]}</div>
                        </div>
                      </div>
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <Row label="Slot Price" icon={<Clock size={16} />}>
                {facilities.map((f) => (
                  <td key={f.id} className="p-5 border-t border-gray-50">
                    <span className="font-bold text-amber-600">{formatINR(f.slot_price)}</span>
                  </td>
                ))}
              </Row>

              <Row label="Total Beds" icon={<BedDouble size={16} />}>
                {facilities.map((f) => (
                  <td key={f.id} className="p-5 border-t border-gray-50">
                    <span className="font-bold text-gray-900">{f.total_beds}</span>
                  </td>
                ))}
              </Row>

              <Row label="Available Beds" icon={<BedDouble size={16} />}>
                {facilities.map((f) => (
                  <td key={f.id} className="p-5 border-t border-gray-50">
                    <span className={`font-bold ${f.available_beds > 10 ? 'text-green-600' : f.available_beds > 0 ? 'text-amber-600' : 'text-red-500'}`}>
                      {f.available_beds}
                    </span>
                    <span className="text-sm text-gray-400 ml-1">/ {f.total_beds}</span>
                  </td>
                ))}
              </Row>

              <Row label="Doctors" icon={<Stethoscope size={16} />}>
                {facilities.map((f) => (
                  <td key={f.id} className="p-5 border-t border-gray-50">
                    <span className="font-bold text-gray-900">{f.doctors.length}</span>
                    <div className="mt-1 space-y-0.5">
                      {f.doctors.slice(0, 4).map((d) => (
                        <div key={d.id} className="text-xs text-gray-500 flex items-center gap-1">
                          <GraduationCap size={12} className="text-amber-400" />
                          {d.name}
                        </div>
                      ))}
                      {f.doctors.length > 4 && <div className="text-xs text-gray-400">+{f.doctors.length - 4} more</div>}
                    </div>
                  </td>
                ))}
              </Row>

              <Row label="Open Slots (48h)" icon={<Clock size={16} />}>
                {facilities.map((f) => (
                  <td key={f.id} className="p-5 border-t border-gray-50">
                    <span className="font-bold text-green-600">{f.open_slots_count}</span>
                  </td>
                ))}
              </Row>

              <Row label="Equipment" icon={<Wrench size={16} />}>
                {facilities.map((f) => (
                  <td key={f.id} className="p-5 border-t border-gray-50">
                    <span className="font-bold text-gray-900">{f.equipment.length}</span>
                    <span className="text-sm text-gray-400 ml-1">items</span>
                  </td>
                ))}
              </Row>

              {allEquipment.map((eqName) => (
                <Row key={eqName} label={eqName} icon={<Wrench size={16} />}>
                  {facilities.map((f) => {
                    const eq = f.equipment.find((e) => e.name === eqName);
                    return (
                      <td key={f.id} className="p-5 border-t border-gray-50">
                        {eq ? (
                          <div className="flex items-center gap-2">
                            <Check size={14} className="text-green-500" />
                            <span className="text-sm text-gray-600">{eq.quantity}x</span>
                            <StarRating rating={eq.quality_rating} size={12} />
                          </div>
                        ) : (
                          <X size={14} className="text-gray-300" />
                        )}
                      </td>
                    );
                  })}
                </Row>
              ))}

              <Row label="Location" icon={<Building2 size={16} />}>
                {facilities.map((f) => (
                  <td key={f.id} className="p-5 border-t border-gray-50">
                    <span className="text-sm text-gray-600">{f.city}</span>
                  </td>
                ))}
              </Row>

              <Row label="">
                {facilities.map((f) => (
                  <td key={f.id} className="p-5 border-t border-gray-50">
                    <button
                      onClick={() => navigate({ name: 'facility', id: f.id })}
                      className="bg-gradient-to-r from-amber-400 to-yellow-500 text-white text-sm font-semibold px-5 py-2 rounded-lg hover:shadow-md transition-all"
                    >
                      View & Book
                    </button>
                  </td>
                ))}
              </Row>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Row({ label, icon, children }: { label: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <>
      <tr>
        <td className="p-5 border-t border-gray-50 text-sm font-medium text-gray-500 align-top">
          {icon && <span className="inline-flex items-center gap-1.5">{icon}{label}</span>}
          {!icon && label}
        </td>
        {children}
      </tr>
    </>
  );
}
