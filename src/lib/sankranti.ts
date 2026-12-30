// ─── Sankranti Special ───────────────────────────────────────────────────────
// Yellu Bella and Sakkare Acchu are sold in 250 g steps, but the price per kg
// drops with pack size (½ kg ₹210, 1 kg ₹415). The checkout server charges
// pricePerUnit × quantity, so every pack size is its own catalogue product,
// priced per piece. The storefront shows one card per item and works out which
// packs make up the weight the customer picked.
//
// Prices below are only the starting values used when the products are first
// published from Admin → Products. After that the catalogue is the source of truth.

import type { OrderItem, Product } from './types';

export const SANKRANTI_CATEGORY = 'Sankranti Special';
/** Advisory minimum for the loose items: smaller orders are allowed, with a note. */
export const SANKRANTI_MOQ_GRAMS = 500;
export const SANKRANTI_STEP_GRAMS = 250;
export const SANKRANTI_MOQ_NOTE = 'Below MOQ (500 g)';

export type SankrantiGroup = 'yellu-bella' | 'sakkare-acchu';

interface SankrantiPack { id: string; group: SankrantiGroup; grams: number }

/** Largest first — packsFor() relies on this order. */
const PACKS: SankrantiPack[] = (['yellu-bella', 'sakkare-acchu'] as const).flatMap(group => [
  { id: `sankranti-${group}-1kg`,  group, grams: 1000 },
  { id: `sankranti-${group}-500g`, group, grams: 500 },
  { id: `sankranti-${group}-250g`, group, grams: 250 },
]);

export const COMBO_ZIP_ID = 'sankranti-combo-ziplock';
export const COMBO_BOX_ID = 'sankranti-combo-mandala-box';

type Seed = Omit<Product, 'createdAt' | 'updatedAt'>;

function seed(id: string, name: string, nameKannada: string, description: string,
  pricePerUnit: number, minOrderQty: number, sortOrder: number): Seed {
  return {
    id, name, nameKannada, description, pricePerUnit, minOrderQty, sortOrder,
    unit: 'piece', category: SANKRANTI_CATEGORY, isActive: true,
    isOnDemand: false, isPopular: false, allowCustomization: false,
    handledBy: 'Sree Lakshmi',
  };
}

const YB = 'Ready-mixed yellu bella for Makara Sankranti.';
const SA = 'Traditional sugar moulds for Makara Sankranti.';
const COMBO = '50 g Yellu Bella + 1 Sakkare Acchu per pack.';

export const SANKRANTI_SEED: Seed[] = [
  seed('sankranti-yellu-bella-250g',   'Mixed Yellu Bella – 250 g pack', 'ಮಿಶ್ರ ಎಳ್ಳು ಬೆಲ್ಲ', YB, 110, 1, 1),
  seed('sankranti-yellu-bella-500g',   'Mixed Yellu Bella – 500 g pack', 'ಮಿಶ್ರ ಎಳ್ಳು ಬೆಲ್ಲ', YB, 210, 1, 2),
  seed('sankranti-yellu-bella-1kg',    'Mixed Yellu Bella – 1 kg pack',  'ಮಿಶ್ರ ಎಳ್ಳು ಬೆಲ್ಲ', YB, 415, 1, 3),
  seed('sankranti-sakkare-acchu-250g', 'Sakkare Acchu – 250 g pack', 'ಸಕ್ಕರೆ ಅಚ್ಚು', SA, 130, 1, 4),
  seed('sankranti-sakkare-acchu-500g', 'Sakkare Acchu – 500 g pack', 'ಸಕ್ಕರೆ ಅಚ್ಚು', SA, 250, 1, 5),
  seed('sankranti-sakkare-acchu-1kg',  'Sakkare Acchu – 1 kg pack',  'ಸಕ್ಕರೆ ಅಚ್ಚು', SA, 400, 1, 6),
  seed(COMBO_ZIP_ID, 'Sankranti Combo – Zip Lock pack', 'ಸಂಕ್ರಾಂತಿ ಕಾಂಬೊ', COMBO, 32.5, 20, 7),
  seed(COMBO_BOX_ID, 'Sankranti Combo – Mandala Box',   'ಸಂಕ್ರಾಂತಿ ಕಾಂಬೊ', COMBO, 42.5, 20, 8),
];

export function isSankranti(p: Pick<Product, 'category'>): boolean {
  return p.category === SANKRANTI_CATEGORY;
}

export function packInfo(productId: string): SankrantiPack | undefined {
  return PACKS.find(p => p.id === productId);
}

export function isCombo(productId: string): boolean {
  return productId === COMBO_ZIP_ID || productId === COMBO_BOX_ID;
}

/** True when all three pack sizes are on sale, so any 250 g step can be made up. */
export function groupAvailable(products: Product[], group: SankrantiGroup): boolean {
  return PACKS.filter(p => p.group === group).every(p => products.some(x => x.id === p.id));
}

/** Split a weight into packs, largest first: 1750 g → 1 kg + 500 g + 250 g. */
export function packsFor(products: Product[], group: SankrantiGroup, grams: number):
{ product: Product; count: number }[] {
  const out: { product: Product; count: number }[] = [];
  let left = grams;
  for (const pack of PACKS.filter(p => p.group === group)) {
    const product = products.find(p => p.id === pack.id);
    const count = Math.floor(left / pack.grams);
    if (!product || count === 0) continue;
    out.push({ product, count });
    left -= count * pack.grams;
  }
  return out;
}

export function priceFor(products: Product[], group: SankrantiGroup, grams: number): number {
  return packsFor(products, group, grams).reduce((s, l) => s + l.count * l.product.pricePerUnit, 0);
}

export function gramsInCart(cart: OrderItem[], group: SankrantiGroup): number {
  return cart.reduce((s, i) => {
    const pack = packInfo(i.productId);
    return pack?.group === group ? s + pack.grams * i.quantity : s;
  }, 0);
}

/**
 * Set how much of an item the cart holds, re-splitting it into packs so that two
 * 250 g additions become one ½ kg pack at the ½ kg price.
 */
export function setGramsInCart(cart: OrderItem[], products: Product[],
  group: SankrantiGroup, grams: number): OrderItem[] {
  const note = grams < SANKRANTI_MOQ_GRAMS ? SANKRANTI_MOQ_NOTE : '';
  const lines: OrderItem[] = packsFor(products, group, Math.max(0, grams)).map(({ product, count }) => ({
    productId: product.id, productName: product.name, unit: product.unit,
    quantity: count, pricePerUnit: product.pricePerUnit,
    totalPrice: count * product.pricePerUnit,
    minOrderQty: 1, customizationNote: note, isOnDemand: product.isOnDemand ?? false,
  }));
  const at = cart.findIndex(i => packInfo(i.productId)?.group === group);
  const rest = cart.filter(i => packInfo(i.productId)?.group !== group);
  rest.splice(at < 0 ? rest.length : at, 0, ...lines);
  return rest;
}

export function formatGrams(g: number): string {
  return g >= 1000 ? `${g / 1000} kg` : `${g} g`;
}
