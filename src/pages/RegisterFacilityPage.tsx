import { useState } from 'react';
import { ArrowLeft, Building2, CheckCircle2, AlertCircle, Loader2, CreditCard } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { FACILITY_LABELS, FACILITY_SUBSCRIPTION_PRICES, formatINR } from '@/lib/constants';
import { navigate } from '@/lib/router';
import type { FacilityType } from '@/lib/types';

export function RegisterFacilityPage() {
  const { user, profile } = useAuth();
  const [step, setStep] = useState(1);
  const [facilityType, setFacilityType] = useState<FacilityType>('private_clinic');
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');
  const [totalBeds, setTotalBeds] = useState(0);
  const [availableBeds, setAvailableBeds] = useState(0);
  const [slotPrice, setSlotPrice] = useState(500);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [facilityId, setFacilityId] = useState<string | null>(null);

  if (!user || profile?.role !== 'facility_manager') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center max-w-md">
          <AlertCircle size={40} className="mx-auto text-amber-400 mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Facility Manager Account Required</h2>
          <p className="text-gray-500 mb-6">Create a facility manager account to register your healthcare facility.</p>
          <button onClick={() => navigate({ name: 'auth', mode: 'signup', role: 'facility_manager' })} className="bg-gradient-to-r from-amber-400 to-yellow-500 text-white font-semibold px-6 py-3 rounded-xl hover:shadow-lg transition-all">
            Sign Up as Facility Manager
          </button>
        </div>
      </div>
    );
  }

  const handleCreateFacility = async () => {
    setLoading(true);
    setError(null);

    const { data, error: err } = await supabase
      .from('facilities')
      .insert({
        manager_id: user!.id,
        name,
        type: facilityType,
        city,
        address,
        phone,
        description,
        subscription_status: 'active',
        slot_price: slotPrice,
        total_beds: totalBeds,
        available_beds: availableBeds,
      })
      .select()
      .single();

    if (err || !data) {
      setError(err?.message ?? 'Failed to create facility. Please try again.');
      setLoading(false);
      return;
    }

    setFacilityId(data.id);
    setStep(3);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-yellow-50 to-white">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <button onClick={() => navigate({ name: 'home' })} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-amber-600 mb-6 transition-colors">
          <ArrowLeft size={16} /> Back to Home
        </button>

        <div className="bg-white rounded-3xl shadow-xl border border-amber-100 p-8">
          {/* Progress steps */}
          <div className="flex items-center justify-between mb-8">
            {['Facility Details', 'Subscription', 'Complete'].map((label, i) => (
              <div key={i} className="flex items-center flex-1 last:flex-none">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  step > i + 1 ? 'bg-green-500 text-white' : step === i + 1 ? 'bg-gradient-to-br from-amber-400 to-yellow-500 text-white' : 'bg-gray-100 text-gray-400'
                }`}>
                  {step > i + 1 ? <CheckCircle2 size={18} /> : i + 1}
                </div>
                <span className={`ml-2 text-xs font-medium hidden sm:block ${step >= i + 1 ? 'text-gray-700' : 'text-gray-400'}`}>{label}</span>
                {i < 2 && <div className={`flex-1 h-0.5 mx-3 ${step > i + 1 ? 'bg-green-400' : 'bg-gray-100'}`} />}
              </div>
            ))}
          </div>

          {error && (
            <div className="flex items-center gap-2 bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl mb-4">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          {/* Step 1: Facility details */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-1">Tell us about your facility</h2>
                <p className="text-sm text-gray-500">This information will be visible to patients searching for healthcare.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Facility Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {(Object.keys(FACILITY_LABELS) as FacilityType[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setFacilityType(t)}
                      className={`px-3 py-2.5 rounded-xl border-2 text-xs font-medium transition-all ${
                        facilityType === t ? 'border-amber-400 bg-amber-50 text-amber-700' : 'border-gray-200 text-gray-500'
                      }`}
                    >
                      {FACILITY_LABELS[t]}
                    </button>
                  ))}
                </div>
              </div>

              <Field label="Facility Name" value={name} onChange={setName} placeholder="e.g. Sunrise Family Clinic" />
              <Field label="City" value={city} onChange={setCity} placeholder="e.g. Mumbai" />
              <Field label="Full Address" value={address} onChange={setAddress} placeholder="Street, area, pincode" />
              <Field label="Contact Phone" value={phone} onChange={setPhone} placeholder="+91 98765 43210" />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="A brief description of your facility..."
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-100 outline-none text-sm resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Field label="Total Beds" type="number" value={String(totalBeds)} onChange={(v) => setTotalBeds(Number(v) || 0)} />
                <Field label="Available Beds" type="number" value={String(availableBeds)} onChange={(v) => setAvailableBeds(Number(v) || 0)} />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Slot Price (in ₹)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₹</span>
                  <input
                    type="number"
                    value={slotPrice}
                    onChange={(e) => setSlotPrice(Number(e.target.value) || 0)}
                    className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-100 outline-none text-sm"
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1">Price patients pay per 15-minute consultation slot.</p>
              </div>

              <button
                onClick={() => setStep(2)}
                disabled={!name || !city || !address || !phone}
                className="w-full bg-gradient-to-r from-amber-400 to-yellow-500 text-white font-semibold py-3 rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
              >
                Continue to Subscription
              </button>
            </div>
          )}

          {/* Step 2: Subscription */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-1">Choose your subscription</h2>
                <p className="text-sm text-gray-500">Monthly subscription based on facility type. Cancel anytime.</p>
              </div>

              <div className="bg-gradient-to-br from-amber-400 to-yellow-500 rounded-2xl p-6 text-white text-center">
                <Building2 size={32} className="mx-auto mb-3 opacity-90" />
                <div className="text-sm opacity-90 mb-1">{FACILITY_LABELS[facilityType]}</div>
                <div className="text-4xl font-bold mb-1">{formatINR(FACILITY_SUBSCRIPTION_PRICES[facilityType])}</div>
                <div className="text-sm opacity-90">per month</div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <CheckCircle2 size={16} className="text-green-500" /> Unlimited doctor profiles & schedules
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <CheckCircle2 size={16} className="text-green-500" /> Real-time slot management
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <CheckCircle2 size={16} className="text-green-500" /> Equipment & bed availability tracking
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <CheckCircle2 size={16} className="text-green-500" /> Set your own slot pricing
                </div>
              </div>

              <div className="bg-amber-50 rounded-xl p-4 text-sm text-amber-700 flex items-center gap-2">
                <CreditCard size={16} />
                This is a prototype — no actual payment will be charged. Click below to activate.
              </div>

              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className="px-5 py-3 rounded-xl border-2 border-gray-200 text-gray-600 font-medium hover:border-gray-300 transition-all">
                  Back
                </button>
                <button
                  onClick={handleCreateFacility}
                  disabled={loading}
                  className="flex-1 bg-gradient-to-r from-amber-400 to-yellow-500 text-white font-semibold py-3 rounded-xl hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle2 size={18} />}
                  {loading ? 'Creating...' : `Activate & Pay ${formatINR(FACILITY_SUBSCRIPTION_PRICES[facilityType])}/mo`}
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Complete */}
          {step === 3 && (
            <div className="text-center py-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
                <CheckCircle2 size={36} className="text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Facility Registered!</h2>
              <p className="text-gray-500 mb-6 max-w-sm mx-auto">
                Your facility is now live on ASPATAAL. Patients can find you, see your doctors' schedules, and book slots instantly.
              </p>
              <button
                onClick={() => navigate({ name: 'facility-dashboard' })}
                className="bg-gradient-to-r from-amber-400 to-yellow-500 text-white font-semibold px-8 py-3 rounded-xl hover:shadow-lg transition-all"
              >
                Go to Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text', placeholder }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-100 outline-none text-sm"
      />
    </div>
  );
}
