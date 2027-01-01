import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Check, ChevronDown, Languages } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function TopBar({ label, variant = "blue" }) {
  const { lang, setLang, languages, t } = useApp();
  const [istTime, setIstTime] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const menuRef = useRef(null);

  const isLight = variant === "light";
  const currentLang =
    languages.find((item) => item.code === lang) || languages[0];

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const formatted = now.toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour12: false,
      });
      setIstTime(formatted);
    };

    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const borderClass = isLight
    ? "border-[#E5E7EB]"
    : "border-white/25";
  const textClass = isLight ? "text-[#0F1115]" : "text-white";
  const mutedTextClass = isLight ? "text-[#6B7280]" : "text-white/85";
  const crosshairClass = isLight ? "text-[#9CA3AF]" : "text-white/55";
  const dotClass = isLight ? "bg-[#0B3B8C]" : "bg-white";
  const buttonClass = isLight
    ? "border-[#E5E7EB] bg-[#F8F9FA] text-[#0F1115] hover:border-[#0B3B8C]"
    : "border-white/25 bg-black/25 text-white hover:border-white/60";

  return (
    <header
      className={`relative w-full border-b ${borderClass} px-4 py-4 sm:px-8`}
    >
      <span
        aria-hidden="true"
        className={`font-data pointer-events-none select-none absolute -bottom-[7px] left-2 text-xs leading-none sm:left-6 ${crosshairClass}`}
      >
        +
      </span>
      <span
        aria-hidden="true"
        className={`font-data pointer-events-none select-none absolute -bottom-[7px] right-2 text-xs leading-none sm:right-6 ${crosshairClass}`}
      >
        +
      </span>

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
        <div className={`inline-flex items-center gap-2 text-xs font-medium sm:text-sm ${textClass}`}>
          <span className={`h-1.5 w-1.5 rounded-[1px] ${dotClass}`} />
          <span>{label || t("heroStatus")}</span>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:gap-5">
          <span
            dir="ltr"
            className={`font-data text-xs tracking-tight sm:text-sm ${mutedTextClass}`}
          >
            IST {istTime || "--:--:--"}
          </span>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={t("navLanguage")}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${buttonClass}`}
            >
              <Languages className="h-3.5 w-3.5" />
              <span>{currentLang.native}</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-75" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 z-50 mt-2 max-h-80 w-56 overflow-y-auto rounded-lg border border-[#E5E7EB] bg-white p-1.5 text-[#0F1115] shadow-xl">
                {languages.map((item) => {
                  const isActive = item.code === lang;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => {
                        setLang(item.code);
                        setMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors ${
                        isActive
                          ? "bg-[#0B3B8C] text-white"
                          : "text-[#0F1115] hover:bg-[#F8F9FA]"
                      }`}
                    >
                      <span className="flex flex-col">
                        <span className="font-medium leading-tight">
                          {item.native}
                        </span>
                        <span
                          className={`text-xs ${
                            isActive ? "text-white/80" : "text-[#6B7280]"
                          }`}
                        >
                          {item.label}
                        </span>
                      </span>
                      {isActive && <Check className="h-4 w-4 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <Link
            to="/"
            className={`inline-flex items-center gap-2 font-semibold tracking-tight ${textClass}`}
          >
            {!logoFailed && (
              <img
                src="/logo.png"
                alt={t("brandName")}
                onError={() => setLogoFailed(true)}
                className="h-7 w-auto object-contain"
              />
            )}
            <span className="text-sm sm:text-base">{t("brandName")}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}