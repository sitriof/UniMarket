import 'server-only';
import { prisma } from '@/lib/prisma';
import { orderTransaction } from '@/features/orders/reservations';
import { ShoppingError } from '@/features/shopping/service';
import { defaultRule, eligible } from '@/features/growth/recognition-service';
import type { Prisma } from '@/generated/prisma/client';
import type { Entry, Person, Thread } from './types';

const paid = { status: { in: ['CONFIRMED', 'COMPLETED'] as ('CONFIRMED' | 'COMPLETED')[] }, payments: { some: { provider: 'WOMPI_SANDBOX', status: 'APPROVED' as const } } };
const access = (userId: string): Prisma.OrderItemWhereInput => ({ order: paid, OR: [{ sellerId: userId }, { order: { buyerId: userId } }], deliveryStatus: { not: 'CANCELLED' } });
const chatAccess = (userId: string): Prisma.ConversationWhereInput => ({ OR: [{ buyerId: userId }, { sellerId: userId }], order: paid });
const personSelect = { id: true, name: true, avatarKey: true, status: true } as const;
function person(u: { id: string; name: string; avatarKey: string | null; status: string }): Person {
  return { id: u.id, name: u.name, avatarKey: u.status === 'ACTIVE' ? u.avatarKey : null, active: u.status === 'ACTIVE' };
}
export async function unread(userId: string) { return prisma.message.count({ where: { conversation: chatAccess(userId), senderId: { not: userId }, readAt: null } }); }
export async function inbox(userId: string) {
  const [items, bookings, chats] = await Promise.all([
    prisma.orderItem.findMany({ where: access(userId), select: { orderId: true, sellerId: true, productTitle: true, seller: { select: personSelect }, order: { select: { buyer: { select: personSelect }, createdAt: true } } }, orderBy: { createdAt: 'desc' } }),
    prisma.tutoringBooking.findMany({ where: { status: { in: ['CONFIRMED', 'COMPLETED'] }, order: paid, OR: [{ studentId: userId }, { service: { tutorId: userId } }] }, select: { orderId: true, titleSnapshot: true, service: { select: { title: true, tutorId: true, tutor: { select: personSelect } } }, order: { select: { buyer: { select: personSelect }, createdAt: true } } } }),
    prisma.conversation.findMany({ where: chatAccess(userId), select: { orderId: true, sellerId: true, messages: { orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: 1, select: { content: true, createdAt: true, senderId: true } }, _count: { select: { messages: { where: { senderId: { not: userId }, readAt: null } } } } } }),
  ]);
  const byKey = new Map(chats.map(c => [`${c.orderId}/${c.sellerId}`, c]));
  const result = new Map<string, Entry>();
  function add(orderId: string, sellerId: string, title: string, buyer: Parameters<typeof person>[0], seller: Parameters<typeof person>[0], createdAt: Date, kind: Entry['kind']) {
    const key = `${orderId}/${sellerId}`;
    const old = result.get(key); if (old) { old.products.push(title); return; }
    const c = byKey.get(key), last = c?.messages[0], sellerView = sellerId === userId;
    const other = person(sellerView ? buyer : seller);
    result.set(key, { orderId, sellerId, name: other.name, person: other, products: [title], kind,
      role: kind === 'TUTORING' ? (sellerView ? 'Estudiante' : 'Tutor') : (sellerView ? 'Comprador' : 'Vendedor'),
      last: last?.content ?? '', lastMine: last?.senderId === userId, date: (last?.createdAt ?? createdAt).toISOString(), unread: c?._count.messages ?? 0 });
  }
  for (const i of items) add(i.orderId, i.sellerId, i.productTitle, i.order.buyer, i.seller, i.order.createdAt, 'PRODUCT');
  for (const b of bookings) if (b.orderId && b.order) add(b.orderId, b.service.tutorId, b.titleSnapshot || b.service.title, b.order.buyer, b.service.tutor, b.order.createdAt, 'TUTORING');
  return [...result.values()].sort((a, b) => b.date.localeCompare(a.date));
}
async function participant(tx: Prisma.TransactionClient, userId: string, orderId: string, sellerId: string) {
  const item = await tx.orderItem.findFirst({ where: { ...access(userId), orderId, sellerId }, select: { order: { select: { buyerId: true, buyer: { select: { name: true } } } }, seller: { select: { name: true } }, productTitle: true } });
  if (item) return item;
  const booking = await tx.tutoringBooking.findFirst({ where: { orderId, status: { in: ['CONFIRMED', 'COMPLETED'] }, order: paid, service: { tutorId: sellerId }, OR: [{ studentId: userId }, { service: { tutorId: userId } }] }, select: { titleSnapshot: true, service: { select: { title: true, tutor: { select: { name: true } } } }, order: { select: { buyerId: true, buyer: { select: { name: true } } } } } });
  if (!booking?.order) throw new ShoppingError('Conversación no disponible.', 404);
  return { order: booking.order, seller: booking.service.tutor, productTitle: booking.titleSnapshot || booking.service.title };
}
export async function thread(userId: string, orderId: string, sellerId: string, before?: string): Promise<Thread> {
  return orderTransaction<Thread>(async tx => {
    const i = await participant(tx, userId, orderId, sellerId);
    const buyerView = userId === i.order.buyerId;
    const profileId = buyerView ? sellerId : i.order.buyerId;
    // All commercial details are scoped to the authorized buyer/seller pair.
    const order = await tx.order.findFirst({ where: { id: orderId, ...paid }, select: {
      reference: true, createdAt: true, status: true, totalAmount: true, discountAmount: true, couponCode: true, buyerProcessingFee: true,
      payments: { where: { provider: 'WOMPI_SANDBOX', status: 'APPROVED' }, select: { paidAt: true }, take: 1 },
      items: { where: { sellerId, deliveryStatus: { not: 'CANCELLED' } }, orderBy: { createdAt: 'asc' }, select: { id: true, productTitle: true, productType: true, quantity: true, unitPrice: true, subtotal: true, deliveryStatus: true, product: { select: { moderatedAt: true, images: { orderBy: { position: 'asc' }, take: 1, select: { id: true } } } } } },
      bookings: { where: { service: { tutorId: sellerId }, status: { in: ['CONFIRMED', 'COMPLETED'] } }, orderBy: { startsAt: 'asc' }, select: { id: true, titleSnapshot: true, modalitySnapshot: true, startsAt: true, endsAt: true, amount: true, status: true, service: { select: { title: true, modality: true } } } },
    } });
    if (!order || (order.status !== 'CONFIRMED' && order.status !== 'COMPLETED')) throw new ShoppingError('Conversación no disponible.', 404);
    const u = await tx.user.findUniqueOrThrow({ where: { id: profileId }, select: { ...personSelect, publicProgram: true, publicFaculty: true, createdAt: true, recognitionSellerHidden: true, recognitionTutorHidden: true } });
    const ratings: Thread['person']['ratings'] = [];
    if (u.status === 'ACTIVE') {
      for (const role of ['SELLER', 'TUTOR'] as const) {
        const r = await tx.profileReview.aggregate({ where: { targetUserId: profileId, role, moderatedAt: null, order: paid }, _avg: { rating: true }, _count: { rating: true } });
        const rule = await tx.recognitionRule.findUnique({ where: { role } }) ?? defaultRule(role);
        ratings.push({ role, average: r._avg.rating, count: r._count.rating, recognized: eligible(rule, r._avg.rating, r._count.rating) && !(role === 'SELLER' ? u.recognitionSellerHidden : u.recognitionTutorHidden) });
      }
    }
    const c = await tx.conversation.findUnique({ where: { orderId_sellerId: { orderId, sellerId } }, select: { id: true } });
    if (before && (!c || !await tx.message.findFirst({ where: { id: before, conversationId: c.id }, select: { id: true } }))) throw new ShoppingError('Mensaje no disponible.', 404);
    const rows = c ? await tx.message.findMany({ where: { conversationId: c.id }, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: 51, ...(before ? { cursor: { id: before }, skip: 1 } : {}), select: { id: true, senderId: true, content: true, createdAt: true, readAt: true } }) : [];
    const messages = rows.slice(0, 50).reverse().map(m => ({ id: m.id, senderId: m.senderId, content: m.content, createdAt: m.createdAt.toISOString(), readAt: m.readAt?.toISOString() ?? null, mine: m.senderId === userId }));
    const lines = order.items.map(l => ({ id: l.id, title: l.productTitle, type: l.productType, quantity: l.quantity, unitPrice: l.unitPrice, subtotal: l.subtotal, status: l.deliveryStatus, image: !l.product.moderatedAt && l.product.images[0] ? `/api/v1/images/${l.product.images[0].id}` : null }));
    const bookings = order.bookings.map(b => ({ id: b.id, title: b.titleSnapshot || b.service.title, modality: b.modalitySnapshot || b.service.modality, startsAt: b.startsAt.toISOString(), endsAt: b.endsAt.toISOString(), amount: b.amount, status: b.status }));
    return { name: u.name, profileId, messages, hasMore: rows.length > 50,
      person: { ...person(u), program: u.status === 'ACTIVE' ? u.publicProgram : null, faculty: u.status === 'ACTIVE' ? u.publicFaculty : null, memberSince: u.status === 'ACTIVE' ? u.createdAt.toISOString() : null, ratings },
      role: bookings.length ? (buyerView ? 'Tutor' : 'Estudiante') : (buyerView ? 'Vendedor' : 'Comprador'),
      order: { reference: order.reference, createdAt: order.createdAt.toISOString(), status: order.status, paidAt: order.payments[0]?.paidAt?.toISOString() ?? null, buyerView,
        subtotal: lines.reduce((n, l) => n + l.subtotal, 0) + bookings.reduce((n, b) => n + b.amount, 0),
        total: buyerView ? order.totalAmount : null, discount: buyerView ? order.discountAmount : null, coupon: buyerView ? order.couponCode : null, fee: buyerView ? order.buyerProcessingFee : null, lines, bookings } };
  });
}
export async function send(userId: string, orderId: string, sellerId: string, content: string) {
  return orderTransaction(async tx => {
    const i = await participant(tx, userId, orderId, sellerId);
    const recent = await tx.message.count({ where: { senderId: userId, createdAt: { gte: new Date(Date.now() - 60000) } } });
    if (recent >= 30) throw new ShoppingError('Demasiados mensajes. Espera un minuto.', 429);
    const c = await tx.conversation.upsert({ where: { orderId_sellerId: { orderId, sellerId } }, create: { orderId, sellerId, buyerId: i.order.buyerId }, update: {} });
    await tx.message.create({ data: { conversationId: c.id, senderId: userId, content } }); return { sent: true };
  });
}
export async function markRead(userId: string, orderId: string, sellerId: string, ids: string[]) {
  return orderTransaction(async tx => {
    await participant(tx, userId, orderId, sellerId);
    await tx.message.updateMany({ where: { id: { in: ids }, conversation: { orderId, sellerId }, senderId: { not: userId }, readAt: null }, data: { readAt: new Date() } }); return { read: true };
  });
}
