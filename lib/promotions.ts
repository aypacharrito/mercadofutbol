export const BOGO_PROMOTION_NAME = "Buy 1, Get 1 Free";

type PromotionLine = {
  unitAmount: number;
  quantity: number;
};

export function calculateBogoPromotion(lines: PromotionLine[]) {
  const normalizedLines = lines.map((line) => ({
    unitAmount: Math.max(0, Math.round(line.unitAmount)),
    quantity: Math.max(0, Math.floor(line.quantity)),
  }));
  const unitCount = normalizedLines.reduce((total, line) => total + line.quantity, 0);
  let freeUnitsRemaining = Math.floor(unitCount / 2);
  const freeQuantities = normalizedLines.map(() => 0);

  normalizedLines
    .map((line, index) => ({ ...line, index }))
    .sort((a, b) => a.unitAmount - b.unitAmount)
    .forEach((line) => {
      if (!freeUnitsRemaining) return;
      const freeQuantity = Math.min(line.quantity, freeUnitsRemaining);
      freeQuantities[line.index] = freeQuantity;
      freeUnitsRemaining -= freeQuantity;
    });

  const merchandiseSubtotalCents = normalizedLines.reduce(
    (total, line) => total + line.unitAmount * line.quantity,
    0,
  );
  const discountCents = normalizedLines.reduce(
    (total, line, index) => total + line.unitAmount * freeQuantities[index],
    0,
  );

  return {
    merchandiseSubtotalCents,
    discountCents,
    promotionSubtotalCents: merchandiseSubtotalCents - discountCents,
    freeQuantities,
  };
}
