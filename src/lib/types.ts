export type FacilityType = 'private_clinic' | 'private_hospital' | 'government_hospital';
export type SubscriptionStatus = 'active' | 'inactive';
export type SlotStatus = 'open' | 'booked';
export type BookingStatus = 'confirmed' | 'completed' | 'cancelled';
export type UserRole = 'patient' | 'facility_manager';

export interface Profile {
  id: string;
  full_name: string;
  phone: string | null;
  role: UserRole;
  created_at: string;
}

export interface Facility {
  id: string;
  manager_id: string;
  name: string;
  type: FacilityType;
  city: string;
  address: string;
  phone: string;
  description: string;
  subscription_status: SubscriptionStatus;
  slot_price: number;
  total_beds: number;
  available_beds: number;
  created_at: string;
}

export interface Equipment {
  id: string;
  facility_id: string;
  name: string;
  quantity: number;
  quality_rating: number;
  created_at: string;
}

export interface Doctor {
  id: string;
  facility_id: string;
  name: string;
  qualification: string;
  specialization: string;
  bio: string;
  created_at: string;
}

export interface Slot {
  id: string;
  doctor_id: string;
  facility_id: string;
  start_time: string;
  end_time: string;
  status: SlotStatus;
  created_at: string;
}

export interface Booking {
  id: string;
  slot_id: string;
  patient_id: string;
  facility_id: string;
  doctor_id: string;
  booking_code: string;
  status: BookingStatus;
  created_at: string;
}

export interface FacilityWithDetails extends Facility {
  equipment: Equipment[];
  doctors: Doctor[];
  doctor_count: number;
  open_slots_count: number;
}

export interface SlotWithDetails extends Slot {
  doctor: Doctor;
  facility: Facility;
}

export interface BookingWithDetails extends Booking {
  slot: Slot;
  doctor: Doctor;
  facility: Facility;
}

export interface FacilityFeedback {
  id: string;
  facility_id: string;
  patient_id: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface FacilityFeedbackWithAuthor extends FacilityFeedback {
  author_name: string;
}

export interface FacilityPhoto {
  id: string;
  facility_id: string;
  uploaded_by: string;
  storage_path: string;
  caption: string;
  category: 'campus' | 'rooms';
  created_at: string;
}
