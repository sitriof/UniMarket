export type Person = { id: string; name: string; avatarKey: string | null; active: boolean };
export type Entry = {
  orderId: string; sellerId: string; name: string; person: Person;
  products: string[]; last: string; date: string; unread: number;
  role: 'Comprador' | 'Vendedor' | 'Estudiante' | 'Tutor';
  kind: 'PRODUCT' | 'TUTORING'; lastMine: boolean;
};
export type Msg = { id: string; senderId: string; content: string; createdAt: string; readAt: string | null; mine: boolean };
export type Line = {
  id: string; title: string; type: 'PHYSICAL' | 'DIGITAL'; quantity: number;
  unitPrice: number; subtotal: number; status: 'PENDING' | 'COORDINATING' | 'READY' | 'DELIVERED' | 'CANCELLED';
  image: string | null;
};
export type Booking = {
  id: string; title: string; modality: string; startsAt: string; endsAt: string;
  amount: number; status: 'PENDING_PAYMENT' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
};
export type Thread = {
  name: string; profileId: string; messages: Msg[]; hasMore: boolean;
  person: Person & { program: string | null; faculty: string | null; memberSince: string | null; ratings: { role: 'SELLER' | 'TUTOR'; average: number | null; count: number; recognized: boolean }[] };
  role: Entry['role'];
  order: { reference: string; createdAt: string; status: 'CONFIRMED' | 'COMPLETED'; paidAt: string | null; buyerView: boolean; subtotal: number; total: number | null; discount: number | null; coupon: string | null; fee: number | null; lines: Line[]; bookings: Booking[] };
};
