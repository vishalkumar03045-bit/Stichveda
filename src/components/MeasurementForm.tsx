import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { ArrowLeft, Check, Loader2, Sparkles } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { Order } from '../types';
import { handleFirestoreError } from '../lib/error-handler';
import { Button } from './ui/Button';

interface MeasurementFormProps {
  user: User;
  editingOrder: Order | null;
  onBack: () => void;
}

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (val: number) => void;
  unit?: string;
  rangeDesc: string;
}

const MeasurementSlider = ({ label, value, min, max, onChange, unit = "inch", rangeDesc }: SliderProps) => (
  <div className="space-y-4">
    <div className="flex justify-between items-baseline mb-2">
      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-brand">{label}</span>
      <span className="text-3xl font-serif font-black text-accent tracking-tighter">
        {value.toFixed(1)}<span className="text-[10px] font-sans font-bold uppercase tracking-widest text-dark/40 ml-1.5">{unit}</span>
      </span>
    </div>
    <div className="relative pt-2 px-1">
      <input 
        type="range" 
        min={min} 
        max={max} 
        step={0.1}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full custom-slider cursor-pointer"
      />
      <div className="flex justify-between mt-4 text-[7px] text-dark/50 uppercase tracking-widest font-black">
        <span className="bg-white px-2 py-1 rounded-full border border-brand/10 shadow-sm">{min}" MIN</span>
        <span className="text-brand font-black">{rangeDesc}</span>
        <span className="bg-white px-2 py-1 rounded-full border border-brand/10 shadow-sm">{max}" MAX</span>
      </div>
    </div>
  </div>
);

export function MeasurementForm({ user, editingOrder, onBack }: MeasurementFormProps) {
  // ... state ... (already updated)
  const [name, setName] = useState(editingOrder?.customerName || '');
  const [phone, setPhone] = useState(editingOrder?.customerPhone || '');
  const [bust, setBust] = useState(editingOrder?.bust || 34.0);
  const [waist, setWaist] = useState(editingOrder?.waist || 28.0);
  const [hip, setHip] = useState(editingOrder?.hip || 36.0);
  const [shoulder, setShoulder] = useState(editingOrder?.shoulder || 14.5);
  const [armHole, setArmHole] = useState(editingOrder?.armHole || 16.0);
  const [sleeveLength, setSleeveLength] = useState(editingOrder?.sleeveLength || 10.0);
  const [sleeveOpening, setSleeveOpening] = useState(editingOrder?.sleeveOpening || 12.0);
  const [frontNeck, setFrontNeck] = useState(editingOrder?.frontNeck || 6.5);
  const [backNeck, setBackNeck] = useState(editingOrder?.backNeck || 8.0);
  const [fullLength, setFullLength] = useState(editingOrder?.fullLength || 40.0);
  const [dueDate, setDueDate] = useState(editingOrder?.dueDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [status, setStatus] = useState<Order['status']>(editingOrder?.status || 'Cutting');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name) return;
    setLoading(true);
    
    const orderData = {
      customerName: name,
      customerPhone: phone,
      bust,
      waist,
      hip,
      shoulder,
      armHole,
      sleeveLength,
      sleeveOpening,
      frontNeck,
      backNeck,
      fullLength,
      status,
      dueDate,
      userId: user.uid,
      updatedAt: serverTimestamp(),
    };

    try {
      if (editingOrder) {
        const orderRef = doc(db, 'orders', editingOrder.id);
        await updateDoc(orderRef, orderData);
      } else {
        await addDoc(collection(db, 'orders'), {
          ...orderData,
          createdAt: serverTimestamp(),
        });
      }
      onBack();
    } catch (error) {
      handleFirestoreError(error, editingOrder ? 'update' : 'create', 'orders');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-bg min-h-screen font-sans">
      <header className="p-8 border-b border-brand/10 flex items-center justify-between bg-white sticky top-0 z-20 shadow-[0_4px_20px_rgba(216,27,96,0.05)]">
        <div className="flex items-center gap-6">
          <button onClick={onBack} className="p-3 hover:bg-brand/5 rounded-2xl text-brand transition-all border border-transparent hover:border-brand/10 shadow-sm hover:shadow-md bg-white">
            <ArrowLeft size={22} />
          </button>
          <div className="flex flex-col">
            <span className="text-[9px] uppercase tracking-[0.3em] text-brand font-black opacity-80">Measurement Portal</span>
            <h1 className="font-serif text-3xl font-black italic text-dark">Muse Profile</h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-brand/10 flex items-center justify-center text-brand shadow-sm border border-brand/5">
            <Sparkles size={22} />
          </div>
          <span className="text-[10px] font-black text-brand uppercase tracking-[0.2em] hidden md:block">
            StitchVeda
          </span>
        </div>
      </header>

      <main className="p-8 md:p-12 max-w-2xl mx-auto space-y-12 pb-32">
        <div className="bg-card p-1 shadow-[0_20px_50px_rgba(216,27,96,0.1)] rounded-[32px] border border-brand/10">
          <div className="bg-card p-10 rounded-[31px] space-y-12">
            {/* Customer Identity Card */}
            <div className="bg-gradient-to-br from-brand-light to-white p-8 rounded-[25px] border border-brand/10 space-y-6">
              <div className="space-y-4">
                <label className="text-[10px] uppercase tracking-[0.3em] font-black text-brand opacity-60 block ml-1">
                  Customer Identity
                </label>
                <input 
                  type="text" 
                  placeholder="Enter Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full py-2 text-3xl font-serif font-black italic border-b-2 border-brand/10 focus:border-brand focus:outline-none transition-all bg-transparent placeholder-brand/20 text-dark"
                />
              </div>

              <div className="relative group">
                <div className="flex items-center gap-4 bg-white/60 p-5 rounded-[22px] border border-brand/10 shadow-sm group-focus-within:border-brand group-focus-within:ring-4 ring-brand/5 transition-all">
                  <div className="p-3 bg-brand-light/50 rounded-2xl">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" className="text-brand">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.414 0 .018 5.394 0 12.03c0 2.12.553 4.189 1.602 6.04L0 24l6.102-1.601a11.79 11.79 0 005.944 1.605h.005c6.634 0 12.032-5.396 12.035-12.032.003-3.218-1.248-6.242-3.511-8.508z"/>
                    </svg>
                  </div>
                  <div className="flex-1">
                    <label className="text-[10px] uppercase tracking-widest font-black text-dark/60">WhatsApp Connectivity</label>
                    <input 
                      type="tel" 
                      placeholder="+91 XXXXX XXXXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full text-lg font-black border-none focus:outline-none transition-colors bg-transparent placeholder-brand/20 text-dark"
                    />
                  </div>
                </div>
              </div>

              <div className="relative group">
                <div className="flex items-center gap-4 bg-white/60 p-5 rounded-[22px] border border-brand/10 shadow-sm group-focus-within:border-brand group-focus-within:ring-4 ring-brand/5 transition-all">
                  <div className="p-3 bg-brand-light/50 rounded-2xl">
                    <Check size={20} className="text-brand" />
                  </div>
                  <div className="flex-1">
                    <label className="text-[10px] uppercase tracking-widest font-black text-dark/60">Target Delivery Date</label>
                    <input 
                      type="date" 
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full text-lg font-black border-none focus:outline-none transition-colors bg-transparent text-dark cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-12 px-2 mt-4">
              {/* Torso Section */}
              <div className="bg-card p-8 rounded-[25px] border border-brand/5 shadow-[0_10px_30px_rgba(216,27,96,0.04)] space-y-10">
                <h3 className="text-[10px] uppercase tracking-[0.4em] font-black text-brand border-b border-brand/10 pb-5">Torso & Measurements</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-14">
                  <MeasurementSlider label="Bust" value={bust} min={20} max={60} onChange={setBust} rangeDesc="Fullest Curve" />
                  <MeasurementSlider label="Waist" value={waist} min={20} max={60} onChange={setWaist} rangeDesc="Narrowest Fit" />
                  <MeasurementSlider label="Hip" value={hip} min={20} max={70} onChange={setHip} rangeDesc="Widest Curve" />
                  <MeasurementSlider label="Shoulder" value={shoulder} min={10} max={25} onChange={setShoulder} rangeDesc="Bone Bridge" />
                </div>
              </div>

              {/* Arms Section */}
              <div className="bg-card p-8 rounded-[25px] border border-brand/5 shadow-[0_10px_30px_rgba(216,27,96,0.04)] space-y-10">
                <h3 className="text-[10px] uppercase tracking-[0.4em] font-black text-accent border-b border-accent/10 pb-5">Arms & Sleeves</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-14">
                  <MeasurementSlider label="Arm Hole" value={armHole} min={10} max={30} onChange={setArmHole} rangeDesc="Arm Passage" />
                  <MeasurementSlider label="Sleeve Length" value={sleeveLength} min={2} max={35} onChange={setSleeveLength} rangeDesc="Shoulder Drop" />
                  <MeasurementSlider label="Opening" value={sleeveOpening} min={5} max={25} onChange={setSleeveOpening} rangeDesc="Cuff Fit" />
                </div>
              </div>

              {/* Neck & Length Section */}
              <div className="bg-card p-8 rounded-[25px] border border-brand/5 shadow-[0_10px_30px_rgba(216,27,96,0.04)] space-y-10">
                <h3 className="text-[10px] uppercase tracking-[0.4em] font-black text-brand border-b border-brand/10 pb-5">Proportion & Flow</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-14">
                  <MeasurementSlider label="Front Neck" value={frontNeck} min={2} max={15} onChange={setFrontNeck} rangeDesc="Neckline Drop" />
                  <MeasurementSlider label="Back Neck" value={backNeck} min={1} max={15} onChange={setBackNeck} rangeDesc="Rear Flow" />
                  <MeasurementSlider label="Full Length" value={fullLength} min={10} max={80} onChange={setFullLength} rangeDesc="Garment Flow" />
                </div>
              </div>
            </div>

            <div className="bg-card p-10 rounded-[25px] border border-brand/10 shadow-[0_10px_30px_rgba(216,27,96,0.06)] space-y-8">
              <label className="text-[10px] uppercase tracking-[0.4em] font-black text-brand border-b border-brand/5 pb-5 block">Production Status</label>
              <div className="flex flex-wrap gap-4">
                {(['Cutting', 'Stitching', 'Finished'] as const).map((stage) => (
                  <button
                    key={stage}
                    onClick={() => setStatus(stage)}
                    className={`flex-1 min-w-[120px] py-5 rounded-[20px] border-2 transition-all font-black text-[10px] uppercase tracking-widest shadow-sm ${
                      status === stage 
                        ? 'border-brand bg-brand text-white shadow-lg shadow-brand/20 scale-[1.03]' 
                        : 'border-brand/5 bg-white text-dark/40 hover:border-brand/40 hover:bg-white'
                    }`}
                  >
                    {stage}
                  </button>
                ))}
              </div>

              {status === 'Finished' && (
                <div className="mt-6 p-8 bg-cyan-50/50 rounded-[25px] border border-accent/20 space-y-6 shadow-inner">
                  <p className="text-[10px] uppercase tracking-[0.3em] font-black text-accent text-center">Notify Muse</p>
                  <div className="grid grid-cols-2 gap-4">
                    <button 
                      onClick={() => {
                        const msg = `Namaste ${name}, your outfit is now stitched and ready at StitchVeda! 🪡 It's in the finishing stage now. We'll alert you for pickup soon.`;
                        window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`);
                      }}
                      className="py-5 px-4 bg-white border border-accent/20 rounded-[18px] text-[10px] font-black uppercase tracking-widest text-accent hover:bg-accent hover:text-white transition-all shadow-sm flex flex-col items-center gap-2"
                    >
                      <span className="text-xl">🪡</span>
                      Process Done
                    </button>
                    <button 
                      onClick={() => {
                        const msg = `Namaste ${name}, your order is ready for pickup! 🎁 Please visit the StitchVeda studio to collect it. See you soon!`;
                        window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`);
                      }}
                      className="py-5 px-4 bg-white border border-brand/20 rounded-[18px] text-[10px] font-black uppercase tracking-widest text-brand hover:bg-brand hover:text-white transition-all shadow-sm flex flex-col items-center gap-2"
                    >
                      <span className="text-xl">🎁</span>
                      At Atelier
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="fixed bottom-0 left-0 right-0 p-8 bg-white/90 backdrop-blur-xl border-t border-brand/10 flex justify-center z-40 shadow-[0_-10px_30px_rgba(216,27,96,0.05)]">
          <Button 
            disabled={!name || loading}
            onClick={handleSave}
            variant="primary"
            className="w-full max-w-xl py-8 rounded-[25px] shadow-2xl shadow-brand/30 text-lg font-serif font-black italic tracking-wider transition-all hover:scale-[1.02]"
          >
            {loading ? (
              <Loader2 className="animate-spin mx-auto" />
            ) : (
              <div className="flex items-center justify-center gap-3">
                <Check size={26} strokeWidth={3} />
                <span>{editingOrder ? 'Update Muse Profile' : 'Enshrine & Begin Crafting'}</span>
              </div>
            )}
          </Button>
        </div>
      </main>
    </div>
  );
}
