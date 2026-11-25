import { AlertTriangle, Database, KeyRound, Loader2, RefreshCw, ShieldCheck, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import {
  getStoredApiKey,
  hasEnvApiKey,
  maskKey,
  saveApiKey,
  validateApiKey,
} from "../services/weatherApi";
import { Badge, Button, Modal } from "./ui";
import { cn } from "../lib/utils";

type ProbeState = "idle" | "checking" | "valid" | "invalid";

export function SettingsModal({
  open,
  onClose,
  onKeySaved,
}: {
  open: boolean;
  onClose: () => void;
  onKeySaved: () => void;
}) {
  const [key, setKey] = useState("");
  const [probe, setProbe] = useState<ProbeState>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [savedKey, setSavedKey] = useState("");

  useEffect(() => {
    if (open) {
      setKey("");
      setProbe("idle");
      setMessage(null);
      setSavedKey(getStoredApiKey());
    }
  }, [open]);

  const handleSave = async () => {
    const candidate = key.trim();
    if (candidate.length < 20) {
      setMessage("Kalit juda qisqa ko'rinadi. OpenWeatherMap kaliti 32 belgidan iborat.");
      setProbe("invalid");
      return;
    }
    setProbe("checking");
    setMessage(null);
    const ok = await validateApiKey(candidate);
    if (ok) {
      saveApiKey(candidate);
      setSavedKey(candidate);
      setProbe("valid");
      setMessage("Kalit tasdiqlandi va saqlandi. Ma'lumotlar qayta yuklanmoqda…");
      onKeySaved();
    } else {
      setProbe("invalid");
      setMessage(
        "Kalit tekshiruvdan o'tmadi. Yangi hisobdagi kalitlar 10-60 daqiqada faollashadi. Kalitni to'g'ri nusxalaganini tekshiring.",
      );
    }
  };

  const handleRemove = () => {
    saveApiKey("");
    setSavedKey(hasEnvApiKey() ? "env" : "");
    setKey("");
    setProbe("idle");
    setMessage("Saqlangan kalit o'chirildi.");
    onKeySaved();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="OpenWeatherMap API sozlamalari"
      description="Kalit faqat brauzeringizda (localStorage) saqlanadi va to'g'ridan-to'g'ri OpenWeatherMap'ga yuboriladi."
      footer={
        <div className="flex items-center justify-between gap-2">
          <Button variant="ghost" size="sm" onClick={handleRemove} className="text-rose-500">
            <Trash2 className="h-3.5 w-3.5" />
            Kalitni o'chirish
          </Button>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Yopish
            </Button>
            <Button size="sm" onClick={handleSave} disabled={probe === "checking"}>
              {probe === "checking" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ShieldCheck className="h-3.5 w-3.5" />
              )}
              Tekshirish va saqlash
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3 dark:border-white/8 dark:bg-white/[0.03]">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <KeyRound className="h-3.5 w-3.5 text-brand-500" />
              Amaldagi kalit
            </span>
            {savedKey ? (
              <Badge tone={savedKey === "env" ? "brand" : "positive"}>
                {savedKey === "env" ? ".env faylidan" : "localStorage"}
              </Badge>
            ) : (
              <Badge tone="warn">o'rnatilmagan</Badge>
            )}
          </div>
          <p className="mt-1.5 font-mono text-[11px] text-slate-600 dark:text-slate-400">
            {savedKey === "env"
              ? "VITE_WEATHER_API_KEY (.env)"
              : savedKey
                ? maskKey(savedKey)
                : "Demo rejim faol — namunaviy ma'lumotlar ko'rsatiladi"}
          </p>
        </div>

        <div>
          <label
            htmlFor="api-key"
            className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            Yangi API kalit
          </label>
          <input
            id="api-key"
            type="password"
            value={key}
            onChange={(event) => {
              setKey(event.target.value);
              setProbe("idle");
            }}
            placeholder="masalan: 3f9a1c7d8b2e4a6f9c0d1e2f3a4b5c6d"
            className={cn(
              "h-11 w-full rounded-xl border bg-white/80 px-3 font-mono text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none dark:bg-white/5 dark:text-slate-100",
              probe === "valid"
                ? "border-emerald-400 ring-2 ring-emerald-400/20"
                : probe === "invalid"
                  ? "border-rose-400 ring-2 ring-rose-400/20"
                  : "border-slate-300/80 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-white/10",
            )}
            autoComplete="off"
            spellCheck={false}
          />
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            Kalitni{" "}
            <a
              href="https://home.openweathermap.org/api_keys"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-brand-600 underline decoration-brand-300 underline-offset-2 dark:text-brand-300"
            >
              home.openweathermap.org
            </a>{" "}
            sahifasida bepul olishingiz mumkin. Bir daqiqada 60 so'rov limiti yetarli.
          </p>
        </div>

        {message ? (
          <div
            className={cn(
              "flex items-start gap-2 rounded-xl border p-3 text-[11px] leading-relaxed",
              probe === "valid"
                ? "border-emerald-300/60 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/25 dark:text-emerald-300"
                : probe === "invalid"
                  ? "border-rose-300/60 bg-rose-500/10 text-rose-700 dark:border-rose-400/25 dark:text-rose-300"
                  : "border-slate-200 bg-slate-500/5 text-slate-600 dark:border-white/10 dark:text-slate-300",
            )}
          >
            {probe === "invalid" ? (
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            ) : (
              <Database className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            )}
            <span>{message}</span>
          </div>
        ) : null}

        <div className="rounded-xl border border-brand-200/60 bg-brand-500/[0.06] p-3 dark:border-brand-400/20">
          <p className="text-[11px] font-semibold text-brand-800 dark:text-brand-200">
            .env orqali sozlash
          </p>
          <pre className="mt-1.5 overflow-x-auto rounded-lg bg-slate-900/90 p-2.5 text-[10px] leading-relaxed text-slate-200">
{`# .env
VITE_WEATHER_API_KEY=sizning_kalitingiz`}
          </pre>
          <p className="mt-1.5 flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
            <RefreshCw className="h-2.5 w-2.5" />
            .env o'zgargandan keyin dev-serverni qayta ishga tushiring.
          </p>
        </div>
      </div>
    </Modal>
  );
}
