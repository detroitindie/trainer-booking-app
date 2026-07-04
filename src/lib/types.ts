export type PaymentStatus = "pending" | "paid" | "cancelled";

export type Slot = {
  id: string;
  title: string;
  starts_at: string;
  capacity: number;
  is_active: boolean;
  note: string | null;
  created_at: string;
  updated_at: string;
};

export type Booking = {
  id: string;
  slot_id: string;
  client_name: string;
  phone: string;
  telegram_username: string | null;
  comment: string | null;
  payment_status: PaymentStatus;
  created_at: string;
  updated_at: string;
};

export type PublicSlot = Slot & {
  bookedCount: number;
};

export type AdminSlot = PublicSlot & {
  bookings: Booking[];
};
