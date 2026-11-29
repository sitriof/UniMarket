// Política académica: importes en pesos enteros, no dinero real.
export const commercial = {
  version: 'sandbox-v1', minimumPurchase: 5000, minimumPayout: 50000,
  productCommissionBps: 1000, tutoringCommissionBps: 1500,
  collectionBps: 265, collectionFixed: 700, vatBps: 1900,
  buyerShareBps: 5000, payoutBps: 40, payoutFixed: 1849,
  maxAmount: 2147483647,
} as const;
