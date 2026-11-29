export type IncomeKind = 'PHYSICAL' | 'DIGITAL' | 'TUTORING';
export type IncomeState = 'PENDING' | 'AVAILABLE' | 'SETTLED';
export type IncomeMovement = { id: string; title: string; kind: IncomeKind; date: string; reference: string; gross: number; commission: number; processing: number; net: number; state: IncomeState };
export type IncomePayout = { id: string; grossAmount: number; fee: number; netAmount: number; createdAt: string };
const monthFormat = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', timeZone: 'America/Bogota' });
function monthKey(date: Date) {
  const parts = monthFormat.formatToParts(date);
  return `${parts.find(p => p.type === 'year')!.value}-${parts.find(p => p.type === 'month')!.value}`;
}
export function summarizeIncome(movements: IncomeMovement[], payouts: IncomePayout[], now: Date) {
  const totals = { pending: 0, available: 0, generated: 0, commission: 0, processing: 0, gross: 0 };
  const kinds: Record<IncomeKind, number> = { PHYSICAL: 0, DIGITAL: 0, TUTORING: 0 };
  const [year, month] = monthKey(now).split('-').map(Number);
  const months = Array.from({ length: 12 }, (_, i) => {
    const date = new Date(Date.UTC(year, month - 12 + i, 15));
    return { key: monthKey(date), label: date.toLocaleDateString('es-CO', { month: 'short', year: '2-digit', timeZone: 'America/Bogota' }), net: 0, PHYSICAL: 0, DIGITAL: 0, TUTORING: 0 };
  });
  const monthly = new Map(months.map(m => [m.key, m]));
  for (const m of movements) {
    if (m.state === 'PENDING') totals.pending += m.net;
    if (m.state === 'AVAILABLE') totals.available += m.net;
    totals.generated += m.net; totals.commission += m.commission; totals.processing += m.processing; totals.gross += m.gross;
    kinds[m.kind] += m.net;
    const bucket = monthly.get(monthKey(new Date(m.date)));
    if (bucket) { bucket.net += m.net; bucket[m.kind] += m.net; }
  }
  const sorted = [...payouts].sort((a,b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id));
  const settled = sorted.reduce((n,p) => n + p.netAmount, 0);
  const payoutFees = sorted.reduce((n,p) => n + p.fee, 0);
  const nextPayoutAt = sorted.length ? new Date(new Date(sorted[0].createdAt).getTime() + 7 * 86400000).toISOString() : null;
  return { ...totals, kinds, months, settled, payoutFees, nextPayoutAt, cooldown: nextPayoutAt !== null && now.getTime() < new Date(nextPayoutAt).getTime(), payouts: sorted, movementCount: movements.length, movements: [...movements].sort((a,b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0,100) };
}
export type IncomeDashboardData = ReturnType<typeof summarizeIncome>;
