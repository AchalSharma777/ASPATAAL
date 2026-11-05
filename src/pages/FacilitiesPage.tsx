import { useEffect, useState, useMemo } from 'react';
import { Search, GitCompare, Check, X, SlidersHorizontal } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { FacilityCard } from '@/components/FacilityCard';
import { FACILITY_LABELS } from '@/lib/constants';
import { navigate } from '@/lib/router';
import type { Facility, FacilityType } from '@/lib/types';

export function FacilitiesPage() {
  const [facilities, setFacilities] = useState<(Facility & { doctor_count: number; open_slots_count: number })[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<FacilityType | 'all'>('all');
  const [compareMode, setCompareMode] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  useEffect(() => {
    (async () => {
      const { data: facs } = await supabase
        .from('facilities')
        .select('*')
        .eq('subscription_status', 'active')
        .order('created_at');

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
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    return facilities.filter((f) => {
      if (typeFilter !== 'all' && f.type !== typeFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return f.name.toLowerCase().includes(q) || f.city.toLowerCase().includes(q) || f.description.toLowerCase().includes(q);
      }
      return true;
    });
  }, [facilities, search, typeFilter]);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-amber-50 to-yellow-50 border-b border-amber-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Find Healthcare Near You</h1>
          <p className="text-gray-500">Browse facilities, compare resources, and book a slot — all in one place.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Search & filter bar */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, city, or specialty..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-100 outline-none text-sm dark:!bg-gray-700"
              />
            </div>
            <div className="flex items-center gap-2">
              <SlidersHorizontal size={18} className="text-gray-400" />
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as FacilityType | 'all')}
                className="px-4 py-2.5 rounded-xl border border-gray-200 focus:border-amber-400 outline-none text-sm bg-white"
              >
                <option value="all">All Types</option>
                <option value="private_clinic">{FACILITY_LABELS.private_clinic}</option>
                <option value="private_hospital">{FACILITY_LABELS.private_hospital}</option>
                <option value="government_hospital">{FACILITY_LABELS.government_hospital}</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3 mt-4 pt-4 border-t border-gray-50">
            <button
              onClick={() => { setCompareMode(!compareMode); setCompareIds([]); }}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                compareMode ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <GitCompare size={16} />
              {compareMode ? 'Cancel Compare' : 'Compare Facilities'}
            </button>
            {compareMode && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <span>Selected: {compareIds.length}/3</span>
                {compareIds.length >= 2 && (
                  <button
                    onClick={() => navigate({ name: 'compare', ids: compareIds })}
                    className="bg-gradient-to-r from-amber-400 to-yellow-500 text-white font-medium px-4 py-1.5 rounded-lg hover:shadow-md transition-all"
                  >
                    Compare Now
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 animate-pulse">
                <div className="flex gap-3 mb-4">
                  <div className="w-12 h-12 bg-gray-100 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-100 rounded w-3/4" />
                    <div className="h-3 bg-gray-100 rounded w-1/2" />
                  </div>
                </div>
                <div className="h-3 bg-gray-100 rounded mb-2" />
                <div className="h-3 bg-gray-100 rounded w-2/3 mb-4" />
                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="h-14 bg-gray-50 rounded-lg" />
                  <div className="h-14 bg-gray-50 rounded-lg" />
                  <div className="h-14 bg-gray-50 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 text-lg">No facilities found matching your search.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((f) => (
              <div key={f.id} className="relative">
                {compareMode && (
                  <div className="absolute top-3 right-3 z-10">
                    {compareIds.includes(f.id) ? (
                      <div className="w-8 h-8 rounded-full bg-amber-400 text-white flex items-center justify-center shadow-md">
                        <Check size={16} />
                      </div>
                    ) : compareIds.length >= 3 ? (
                      <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-400 flex items-center justify-center">
                        <X size={16} />
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-white border-2 border-gray-200 flex items-center justify-center" />
                    )}
                  </div>
                )}
                <FacilityCard
                  facility={f}
                  compareMode={compareMode}
                  selected={compareIds.includes(f.id)}
                  onToggleCompare={toggleCompare}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
