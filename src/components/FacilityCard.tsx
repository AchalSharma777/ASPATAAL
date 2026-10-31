import { Building2, BedDouble, Stethoscope, Clock } from 'lucide-react';
import type { Facility } from '@/lib/types';
import { FACILITY_LABELS, formatINR } from '@/lib/constants';
import { navigate } from '@/lib/router';

interface FacilityCardProps {
  facility: Facility & { doctor_count?: number; open_slots_count?: number };
  compareMode?: boolean;
  selected?: boolean;
  onToggleCompare?: (id: string) => void;
}

export function FacilityCard({ facility, compareMode, selected, onToggleCompare }: FacilityCardProps) {
  const typeColors: Record<string, string> = {
    private_clinic: 'bg-sky-50 text-sky-700 border-sky-200',
    private_hospital: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    government_hospital: 'bg-orange-50 text-orange-700 border-orange-200',
  };

  return (
    <div
      className={`motion-card bg-white dark:bg-gray-900 rounded-2xl border-2 transition-all duration-300 hover:shadow-xl cursor-pointer group ${
        selected ? 'border-amber-400 shadow-lg' : 'border-gray-100 hover:border-amber-200'
      }`}
      onClick={() => compareMode ? onToggleCompare?.(facility.id) : navigate({ name: 'facility', id: facility.id })}
    >
      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center text-white shadow-md shrink-0">
              <Building2 size={22} />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-base leading-tight group-hover:text-amber-600 transition-colors">
                {facility.name}
              </h3>
              <span className={`inline-block mt-1 text-xs font-medium px-2 py-0.5 rounded-full border ${typeColors[facility.type]}`}>
                {FACILITY_LABELS[facility.type]}
              </span>
            </div>
          </div>
        </div>

        <p className="text-sm text-gray-500 line-clamp-2 mb-4">{facility.description}</p>

        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="text-center bg-gray-50 rounded-lg py-2">
            <BedDouble size={16} className="mx-auto text-gray-400 mb-1" />
            <div className="text-xs text-gray-500">Beds</div>
            <div className="font-bold text-sm text-gray-900">{facility.available_beds}/{facility.total_beds}</div>
          </div>
          <div className="text-center bg-gray-50 rounded-lg py-2">
            <Stethoscope size={16} className="mx-auto text-gray-400 mb-1" />
            <div className="text-xs text-gray-500">Doctors</div>
            <div className="font-bold text-sm text-gray-900">{facility.doctor_count ?? '-'}</div>
          </div>
          <div className="text-center bg-gray-50 rounded-lg py-2">
            <Clock size={16} className="mx-auto text-gray-400 mb-1" />
            <div className="text-xs text-gray-500">Slots</div>
            <div className="font-bold text-sm text-green-600">{facility.open_slots_count ?? '-'}</div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-gray-50">
          <div>
            <span className="text-xs text-gray-400">Slot from</span>
            <div className="font-bold text-amber-600">{formatINR(facility.slot_price)}</div>
          </div>
          <span className="text-sm font-medium text-amber-600 group-hover:translate-x-1 transition-transform">
            View Details →
          </span>
        </div>
      </div>
    </div>
  );
}
