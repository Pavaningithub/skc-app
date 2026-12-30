import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import type { Product } from '../lib/types';
import {
  COMBO_BOX_ID, COMBO_ZIP_ID, SANKRANTI_MOQ_GRAMS, SANKRANTI_STEP_GRAMS,
  formatGrams, groupAvailable, priceFor, type SankrantiGroup,
} from '../lib/sankranti';

const MAROON = '#8b1a1a';

const rupees = (n: number) => `₹${n.toLocaleString('en-IN', {
  minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2,
})}`;

export default function SankrantiSection({ products, onAddWeight, onAddCombo }: {
  products: Product[];
  onAddWeight: (group: SankrantiGroup, grams: number) => void;
  onAddCombo: (product: Product, qty: number) => void;
}) {
  const zip = products.find(p => p.id === COMBO_ZIP_ID);
  const box = products.find(p => p.id === COMBO_BOX_ID);
  const yellu = groupAvailable(products, 'yellu-bella');
  const acchu = groupAvailable(products, 'sakkare-acchu');
  if (!yellu && !acchu && !zip && !box) return null;

  return (
    <section id="sankranti" className="max-w-4xl mx-auto px-4 pt-5 pb-5 scroll-mt-14">
      <div className="rounded-2xl overflow-hidden shadow-md" style={{ background: '#fffaf0', border: '1.5px solid #d4a24a' }}>
        <div className="px-4 py-4 text-center" style={{ background: MAROON }}>
          <h2 className="text-xl font-bold text-white" style={{ fontFamily: 'Georgia, serif' }}>
            Sankranti Special <span className="whitespace-nowrap">/ ಸಂಕ್ರಾಂತಿ ವಿಶೇಷ</span>
          </h2>
          <p className="text-sm mt-1" style={{ color: '#ffe3a3' }}>ಎಳ್ಳು ಬೆಲ್ಲ ತಿಂದು, ಒಳ್ಳೆಯ ಮಾತಾಡಿ.</p>
        </div>

        <div className="grid gap-4 p-4 md:grid-cols-3">
          {yellu && (
            <WeightCard group="yellu-bella" title="Mixed Yellu Bella" kannada="ಮಿಶ್ರ ಎಳ್ಳು ಬೆಲ್ಲ"
              products={products} onAdd={onAddWeight} />
          )}
          {acchu && (
            <WeightCard group="sakkare-acchu" title="Sakkare Acchu" kannada="ಸಕ್ಕರೆ ಅಚ್ಚು"
              pieces={{ 500: '15–20 pcs', 1000: '40–45 pcs' }}
              products={products} onAdd={onAddWeight} />
          )}
          {(zip || box) && <ComboCard zip={zip} box={box} onAdd={onAddCombo} />}
        </div>

        <p className="text-xs text-center px-4 pb-4" style={{ color: '#7a4010' }}>Delivery charges extra.</p>
      </div>
    </section>
  );
}

function CardShell({ image, title, kannada, children }: {
  image: string; title: string; kannada: string; children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl overflow-hidden flex flex-col" style={{ border: '1px solid #ecd9b0' }}>
      <img src={image} alt={title} className="w-full h-40 object-cover" />
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-bold text-base leading-tight" style={{ color: '#3d1c02' }}>{title}</h3>
        <p className="text-sm mt-0.5" style={{ color: '#8a5528' }}>{kannada}</p>
        {children}
      </div>
    </div>
  );
}

function AddButton({ label, price, onClick }: { label: string; price: number; onClick: () => void }) {
  return (
    <button onClick={onClick}
      className="w-full flex items-center justify-between text-white font-bold py-3 px-4 rounded-xl text-sm"
      style={{ background: MAROON }}>
      <span>{label}</span><span>{rupees(price)}</span>
    </button>
  );
}

const stepBtn = 'w-11 h-11 rounded-xl flex items-center justify-center border bg-white disabled:opacity-40';

function WeightCard({ group, title, kannada, pieces, products, onAdd }: {
  group: SankrantiGroup; title: string; kannada: string;
  pieces?: Record<number, string>;
  products: Product[]; onAdd: (group: SankrantiGroup, grams: number) => void;
}) {
  const [grams, setGrams] = useState(SANKRANTI_MOQ_GRAMS);
  const belowMoq = grams < SANKRANTI_MOQ_GRAMS;

  return (
    <CardShell image={`/sankranti/${group}.webp`} title={title} kannada={kannada}>
      <div className="grid grid-cols-3 gap-1.5 mt-3">
        {[250, 500, 1000].map(g => (
          <button key={g} onClick={() => setGrams(g)} aria-pressed={grams === g}
            className="rounded-xl py-2 px-1 text-center border"
            style={grams === g
              ? { background: '#fdf0d5', borderColor: MAROON }
              : { background: '#fff', borderColor: '#e5d5b8' }}>
            <span className="block text-xs text-gray-600">{formatGrams(g)}</span>
            <span className="block text-sm font-bold" style={{ color: MAROON }}>{rupees(priceFor(products, group, g))}</span>
          </button>
        ))}
      </div>
      {pieces && (
        <p className="text-xs text-gray-600 mt-2">
          Approx. {Object.entries(pieces).map(([g, p]) => `${p} in ${formatGrams(Number(g))}`).join(', ')}
        </p>
      )}

      <div className="flex items-center gap-3 mt-3">
        <button className={stepBtn} style={{ borderColor: '#e0d0c0' }} aria-label={`Less ${title}`}
          disabled={grams <= SANKRANTI_STEP_GRAMS}
          onClick={() => setGrams(g => Math.max(SANKRANTI_STEP_GRAMS, g - SANKRANTI_STEP_GRAMS))}>
          <Minus className="w-4 h-4 text-gray-600" />
        </button>
        <span className="flex-1 text-center font-bold text-gray-800" aria-live="polite">{formatGrams(grams)}</span>
        <button className={stepBtn} style={{ borderColor: '#e0d0c0' }} aria-label={`More ${title}`}
          onClick={() => setGrams(g => g + SANKRANTI_STEP_GRAMS)}>
          <Plus className="w-4 h-4 text-gray-600" />
        </button>
      </div>

      <p className="text-xs mt-3 mb-3 rounded-lg px-3 py-2"
        style={belowMoq
          ? { background: '#fff3cd', color: '#7a4b00', border: '1px solid #f0c95c' }
          : { background: '#faf5ea', color: '#6b4a26', border: '1px solid transparent' }}>
        {belowMoq
          ? <><strong>Note:</strong> our minimum order quantity (MOQ) is 500 g. You can still order 250 g.</>
          : <>Minimum order quantity (MOQ): 500 g, in steps of 250 g.</>}
      </p>

      <div className="mt-auto">
        <AddButton label="Add to Cart" price={priceFor(products, group, grams)} onClick={() => onAdd(group, grams)} />
      </div>
    </CardShell>
  );
}

function ComboCard({ zip, box, onAdd }: {
  zip?: Product; box?: Product; onAdd: (product: Product, qty: number) => void;
}) {
  const [useBox, setUseBox] = useState(!zip);
  const product = (useBox ? box : zip) ?? zip ?? box!;
  const min = product.minOrderQty || 1;
  // Text, not a number, so the customer can clear the box while typing.
  const [text, setText] = useState(String(min));
  const qty = Math.max(min, Math.floor(Number(text)) || 0);
  const tooFew = (Math.floor(Number(text)) || 0) < min;

  return (
    <CardShell image="/sankranti/combo.webp" title="Special Sankranti Combo" kannada="ಸಂಕ್ರಾಂತಿ ಕಾಂಬೊ">
      <p className="text-sm text-gray-600 mt-2">Each pack: 50 g Yellu Bella + 1 Sakkare Acchu</p>
      <p className="mt-2 text-sm text-gray-600">
        <strong className="text-lg" style={{ color: MAROON }}>{rupees(product.pricePerUnit * min)}</strong> for {min} packs
        {' '}({rupees(product.pricePerUnit)} each)
      </p>

      {zip && box && (
        <div className="grid grid-cols-2 gap-1.5 mt-3">
          {[{ on: false, label: 'Zip Lock', extra: 'Included' },
            { on: true, label: 'Mandala Box', extra: `+${rupees(box.pricePerUnit - zip.pricePerUnit)} per box` }].map(o => (
            <button key={o.label} onClick={() => setUseBox(o.on)} aria-pressed={useBox === o.on}
              className="rounded-xl py-2 px-1 text-center border"
              style={useBox === o.on
                ? { background: '#fdf0d5', borderColor: MAROON }
                : { background: '#fff', borderColor: '#e5d5b8' }}>
              <span className="block text-sm font-bold" style={{ color: '#3d1c02' }}>{o.label}</span>
              <span className="block text-xs text-gray-600">{o.extra}</span>
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center gap-3 mt-3">
        <button className={stepBtn} style={{ borderColor: '#e0d0c0' }} aria-label="Fewer combo packs"
          disabled={qty <= min} onClick={() => setText(String(Math.max(min, qty - 1)))}>
          <Minus className="w-4 h-4 text-gray-600" />
        </button>
        <label className="flex-1 flex items-center justify-center gap-1.5 font-bold text-gray-800">
          <input type="number" inputMode="numeric" min={min} value={text} aria-label="Number of combo packs"
            onChange={e => setText(e.target.value)} onBlur={() => setText(String(qty))}
            className="w-16 h-11 text-center border rounded-xl" style={{ borderColor: '#e0d0c0' }} />
          packs
        </label>
        <button className={stepBtn} style={{ borderColor: '#e0d0c0' }} aria-label="More combo packs"
          onClick={() => setText(String(qty + 1))}>
          <Plus className="w-4 h-4 text-gray-600" />
        </button>
      </div>

      <p className="text-xs mt-3 mb-3 rounded-lg px-3 py-2"
        style={tooFew ? { background: '#fff3cd', color: '#7a4b00' } : { background: '#faf5ea', color: '#6b4a26' }}>
        Minimum order: {min} packs.
      </p>

      <div className="mt-auto">
        <AddButton label="Add to Cart" price={Math.round(product.pricePerUnit * qty)}
          onClick={() => { setText(String(qty)); onAdd(product, qty); }} />
      </div>
    </CardShell>
  );
}
