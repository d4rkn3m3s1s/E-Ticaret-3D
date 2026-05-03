import { useState, useEffect } from "react";
import { Truck, MapPin, Clock, Check } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

const MAJOR_CITIES = ["İstanbul","Ankara","İzmir","Bursa","Antalya","Adana","Konya","Eskişehir","Gaziantep","Kayseri","Mersin","Trabzon","Samsun","Denizli","Kocaeli"];

interface EstimateData {
  label: string;
  dateStr: string;
  carrier: string;
  cutoff: string | null;
  isToday: boolean;
  isTomorrow: boolean;
  daysToAdd: number;
  dayName: string;
}

export function DeliveryEstimate() {
  const [city, setCity] = useState("İstanbul");
  const [estimate, setEstimate] = useState<EstimateData | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchEstimate = async (c: string) => {
    setLoading(true);
    try {
      const r = await fetch(`${BASE}/api/delivery-estimate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ city: c }),
      });
      setEstimate(await r.json());
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchEstimate(city); }, []);

  const clip = "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))";
  const color = estimate?.isToday ? "#00ff41" : estimate?.isTomorrow ? "#3b82f6" : "#f59e0b";

  return (
    <div className="border border-white/8 bg-[#0a0a0a] p-3" style={{ clipPath: clip }}>
      <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest mb-2 flex items-center gap-1.5">
        <Truck className="h-3 w-3" /> TESLİMAT TAHMİNİ
      </div>

      <div className="flex items-center gap-2 mb-2">
        <MapPin className="h-3 w-3 text-white/30 shrink-0" />
        <select
          value={city}
          onChange={e => { setCity(e.target.value); fetchEstimate(e.target.value); }}
          className="flex-1 bg-transparent text-[10px] font-mono text-white/60 outline-none border-none cursor-pointer"
        >
          {MAJOR_CITIES.map(c => <option key={c} value={c} className="bg-[#0a0a0a]">{c}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="h-6 bg-white/5 animate-pulse rounded" />
      ) : estimate ? (
        <div className="flex items-center justify-between">
          <div>
            <div className="font-mono font-black text-sm" style={{ color }}>
              {estimate.label}
            </div>
            <div className="text-[9px] font-mono text-white/30">{estimate.dateStr} — {estimate.carrier}</div>
          </div>
          <div className="flex items-center gap-1" style={{ color }}>
            {estimate.isToday ? <Clock className="h-4 w-4" /> : <Check className="h-4 w-4" />}
          </div>
        </div>
      ) : null}

      {estimate?.cutoff && (
        <div className="mt-1.5 text-[8px] font-mono text-primary/60 flex items-center gap-1">
          <Clock className="h-2.5 w-2.5" /> {estimate.cutoff}
        </div>
      )}
    </div>
  );
}
