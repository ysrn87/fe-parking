export type SlotSize = 'small' | 'medium' | 'large';
export type SlotStatus = 'available' | 'occupied';
export type BookingStatus = 'active' | 'ended';
export type VehicleType = 'motorcycle' | 'sedan' | 'suv';

export interface ParkingSlot {
  id: string;
  row: string;
  number: number;
  size: SlotSize;
  status: SlotStatus;
  bookingId?: string;
  x: number;
  y: number;
}

export interface Booking {
  id: string;
  slotId: string;
  name: string;
  vehicleNumber: string;
  vehicleType: VehicleType;
  duration: number; // in minutes
  startTime: string; // ISO string
  status: BookingStatus;
}

export interface ParkingState {
  slots: ParkingSlot[];
  bookings: Booking[];
  selectedSlotId: string | null;
  activeBookingId: string | null;
  view: 'map' | 'detail';
  searchQuery: string;
  filterSize: SlotSize | 'all';
  filterStatus: SlotStatus | 'all';
}

export type ParkingAction =
  | { type: 'SELECT_SLOT'; payload: string | null }
  | { type: 'BOOK_SLOT'; payload: Booking }
  | { type: 'END_SESSION'; payload: string }
  | { type: 'SET_VIEW'; payload: 'map' | 'detail' }
  | { type: 'SET_ACTIVE_BOOKING'; payload: string | null }
  | { type: 'SET_SEARCH'; payload: string }
  | { type: 'SET_FILTER_SIZE'; payload: SlotSize | 'all' }
  | { type: 'SET_FILTER_STATUS'; payload: SlotStatus | 'all' }
  | { type: 'LOAD_STATE'; payload: { slots: ParkingSlot[]; bookings: Booking[] } };
