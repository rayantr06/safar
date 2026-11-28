"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import Image from "next/image";
import { Anchor, Compass, Phone } from "lucide-react";
import { safarButtonVariants } from "@/design-system/components/Button";
import { cn } from "@/lib/utils/cn";
import s from "./maintenance.module.css";

type Lang = "fr" | "en" | "ar";
const LANGS: Lang[] = ["fr", "en", "ar"];
const PHONE = "213556483634";

const T = {
  fr: {
    tag: "Maintenance · en carénage",
    h1a: "Le site",
    h1b: "fait escale",
    lead: "Comme nos bateaux en fin de saison, notre site est en carénage : sorti de l’eau pour un coup de peinture. La mer, elle, reste ouverte. Les sorties continuent et l’équipe prend vos réservations directement sur WhatsApp.",
    ctaWa: "Réserver sur WhatsApp",
    ctaCall: "Appeler Safar DZ au 0556 48 36 34",
    mail: "Ou par email :",
    greet: "Bons baisers de Béjaïa",
    alt: "Illustration : le phare du Cap Carbon et un petit bateau sur cales, en plein carénage, au bord de la mer à Béjaïa.",
    boardTag: "Bulletin du port",
    boardTitle: "Les sorties continuent",
    boardSub: "Choisissez votre timbre : il ouvre WhatsApp avec votre demande déjà écrite.",
    s1: "Bateau collectif",
    s2: "Bateau privé",
    s3: "Jet-ski",
    s4: "Quad",
    s5: "Réservation en ligne",
    open: "Départs maintenus",
    docked: "Bientôt de retour",
    overprint: "En carénage",
    port: "Port de Béjaïa",
    follow: "Suivez la remise à l’eau",
    waGeneral: "Bonjour Safar DZ, je souhaite réserver une sortie.",
    waItem: "Bonjour Safar DZ, je souhaite réserver : {x}.",
  },
  en: {
    tag: "Maintenance · short stopover",
    h1a: "Our site is",
    h1b: "in dry dock",
    lead: "Like our boats at the end of the season, the website is out of the water for a fresh coat of paint. The sea stays open: trips are still running and the team takes your bookings directly on WhatsApp.",
    ctaWa: "Book on WhatsApp",
    ctaCall: "Call Safar DZ on 0556 48 36 34",
    mail: "Or by email:",
    greet: "Greetings from Béjaïa",
    alt: "Illustration: the Cap Carbon lighthouse and a small boat up on stands for maintenance, by the sea in Béjaïa.",
    boardTag: "Harbour bulletin",
    boardTitle: "Trips are still running",
    boardSub: "Pick a stamp: it opens WhatsApp with your request already written.",
    s1: "Group boat trip",
    s2: "Private boat",
    s3: "Jet ski",
    s4: "Quad",
    s5: "Online booking",
    open: "Departures running",
    docked: "Back soon",
    overprint: "In dry dock",
    port: "Port of Béjaïa",
    follow: "Follow the relaunch",
    waGeneral: "Hello Safar DZ, I'd like to book a trip.",
    waItem: "Hello Safar DZ, I'd like to book: {x}.",
  },
  ar: {
    tag: "صيانة · توقف قصير",
    h1a: "موقعنا",
    h1b: "في ورشة الصيانة",
    lead: "مثل قواربنا في نهاية الموسم، أخرجنا موقعنا من الماء لطلاء جديد. أما البحر فيبقى مفتوحاً: الرحلات مستمرة، والفريق يستقبل حجوزاتكم مباشرة عبر واتساب.",
    ctaWa: "احجز عبر واتساب",
    ctaCall: "اتصل بسفر ديزاد على 0556 48 36 34",
    mail: "أو عبر البريد الإلكتروني:",
    greet: "تحياتنا من بجاية",
    alt: "رسم توضيحي: منارة رأس كاربون وقارب صغير على الحوامل للصيانة على شاطئ بجاية.",
    boardTag: "نشرة الميناء",
    boardTitle: "الرحلات مستمرة",
    boardSub: "اختر طابعك: يفتح واتساب ورسالتك جاهزة.",
    s1: "قارب جماعي",
    s2: "قارب خاص",
    s3: "جت سكي",
    s4: "كواد",
    s5: "الحجز عبر الموقع",
    open: "الانطلاقات متواصلة",
    docked: "نعود قريباً",
    overprint: "في الصيانة",
    port: "ميناء بجاية",
    follow: "تابعوا عودتنا",
    waGeneral: "مرحباً سفر ديزاد، أرغب في حجز رحلة.",
    waItem: "مرحباً سفر ديزاد، أرغب في حجز: {x}.",
  },
} as const;

type StampKey = "s1" | "s2" | "s3" | "s4";
const STAMPS: { key: StampKey; img: string }[] = [
  { key: "s1", img: "/maintenance/stamp-collectif.webp" },
  { key: "s2", img: "/maintenance/stamp-prive.webp" },
  { key: "s3", img: "/maintenance/stamp-jetski.webp" },
  { key: "s4", img: "/maintenance/stamp-quad.webp" },
];

const delay = (n: number) => ({ "--d": n }) as CSSProperties;

// SafarButton look on a link. The text-safar-button-* class stays outside cn():
// tailwind-merge reads it as a text color and would drop text-white.
const ctaClass = (variant: "primary" | "secondary") =>
  `${cn(safarButtonVariants({ variant, size: "large" }), "px-6 max-sm:w-full")} text-safar-button-lg`;
const waLink = (text: string) => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;

// Language preference: saved choice, else browser language, else French.
// Kept outside React so the server renders French and the client switches
// to the visitor's language right after hydration (useSyncExternalStore).
const LANG_KEY = "safar-lang";
let chosenLang: Lang | null = null;
const langListeners = new Set<() => void>();

function readLang(): Lang {
  if (chosenLang) return chosenLang;
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(LANG_KEY);
  } catch {}
  const nav = navigator.language.slice(0, 2);
  return LANGS.find((l) => l === saved) ?? LANGS.find((l) => l === nav) ?? "fr";
}

function saveLang(next: Lang) {
  chosenLang = next;
  try {
    localStorage.setItem(LANG_KEY, next);
  } catch {}
  langListeners.forEach((notify) => notify());
}

function subscribeLang(notify: () => void) {
  langListeners.add(notify);
  return () => {
    langListeners.delete(notify);
  };
}

// The postmark always shows the visitor's date (French, like a real Algerian
// postmark). Read on the client so the static build doesn't freeze its own date.
const noSubscribe = () => () => {};
function todayPostmark() {
  const now = new Date();
  const month = new Intl.DateTimeFormat("fr-FR", { month: "short" }).format(now).replace(".", "").toUpperCase();
  return `${String(now.getDate()).padStart(2, "0")}|${month} ${now.getFullYear()}`;
}

export function MaintenanceClient({ className }: { className?: string }) {
  const lang = useSyncExternalStore(subscribeLang, readLang, () => "fr" as Lang);
  const [switching, setSwitching] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const t = T[lang];
  const isRtl = lang === "ar";
  const [pmDay, pmMonth] = useSyncExternalStore(noSubscribe, todayPostmark, () => "|").split("|");

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  // short fade between languages
  const switchTo = (next: Lang) => {
    if (next === lang) return;
    setSwitching(true);
    timer.current = setTimeout(() => {
      saveLang(next);
      setSwitching(false);
    }, 180);
  };

  return (
    <div lang={lang} dir={isRtl ? "rtl" : "ltr"} className={cn(s.root, switching && s.switching, className)}>
      {/* ============ Header ============ */}
      <header className={cn(s.wrap, "flex items-center justify-between gap-4 pt-[22px] pb-2")}>
        <Image src="/logo.png" alt="Safar DZ" width={1024} height={509} loading="eager" className="h-auto w-[108px] sm:w-[132px]" />
        <div role="group" aria-label="Langue / Language / اللغة" className={s.lang}>
          {LANGS.map((l) => (
            <button
              key={l}
              type="button"
              lang={l === "ar" ? "ar" : undefined}
              aria-pressed={lang === l}
              onClick={() => switchTo(l)}
            >
              {l === "ar" ? "عربي" : l.toUpperCase()}
            </button>
          ))}
        </div>
      </header>

      <main>
        {/* ============ Hero ============ */}
        <section className={cn(s.wrap, s.hero)}>
          <div>
            <p className={cn(s.travelStamp, s.reveal)} style={delay(0)}>
              <Anchor aria-hidden="true" strokeWidth={2.2} />
              <span className={s.i18n}>{t.tag}</span>
            </p>

            <h1 className={cn(s.h1, s.reveal)} style={delay(1)}>
              <span className={cn(s.line, s.i18n)}>{t.h1a}</span>
              <span className={s.line}>
                <span className={cn(s.swoosh, s.i18n)}>{t.h1b}</span>
              </span>
            </h1>

            <p className={cn(s.lead, s.i18n, s.reveal)} style={delay(2)}>
              {t.lead}
            </p>

            <div className={cn(s.ctas, s.reveal, "flex flex-wrap gap-3")} style={delay(3)}>
              {/* links styled as SafarButton: its asChild mode breaks on the spinner + children pair */}
              <a
                href={waLink(t.waGeneral)}
                target="_blank"
                rel="noopener noreferrer"
                className={ctaClass("primary")}
              >
                <WhatsAppIcon />
                <span className={s.i18n}>{t.ctaWa}</span>
              </a>
              <a
                href="tel:+213556483634"
                aria-label={t.ctaCall}
                className={ctaClass("secondary")}
              >
                <Phone aria-hidden="true" className="size-5" />
                <span className={s.num} dir="ltr">
                  0556 48 36 34
                </span>
              </a>
            </div>

            <p className={cn(s.mailNote, s.reveal)} style={delay(4)}>
              <span className={s.i18n}>{t.mail}</span>{" "}
              <a href="mailto:safardz@gmail.com" dir="ltr">
                safardz@gmail.com
              </a>
            </p>
          </div>

          {/* Postcard stack */}
          <div className={cn(s.heroArt, s.reveal)} style={delay(2)}>
            <div className={s.cardBack} aria-hidden="true">
              <div className={s.cardLines}>
                <span />
                <span />
                <span />
              </div>
              <i className={s.cardDivider} />
            </div>

            <figure className={s.postcard}>
              <Image
                src="/maintenance/postcard-bejaia.webp"
                alt={t.alt}
                width={1248}
                height={832}
                preload
                sizes="(max-width: 920px) 92vw, 600px"
                className={s.postcardImg}
              />
              <figcaption className={cn(s.greet, s.i18n)} dir={isRtl ? "rtl" : "ltr"}>
                {t.greet}
              </figcaption>

              <svg className={s.postmark} viewBox="0 0 230 124" aria-hidden="true">
                <defs>
                  <path id="pm-ring" d="M62 62 m-45 0 a45 45 0 1 1 90 0 a45 45 0 1 1 -90 0" />
                </defs>
                <g fill="none" stroke="currentColor">
                  <circle cx="62" cy="62" r="56" strokeWidth="2.4" />
                  <circle cx="62" cy="62" r="34" strokeWidth="1.6" />
                  {[34, 52, 70, 88].map((y) => (
                    <path key={y} d={`M126 ${y} q11 -8 22 0 t22 0 t22 0 t22 0 t14 0`} strokeWidth="2.6" strokeLinecap="round" />
                  ))}
                </g>
                <text fontSize="10.5" letterSpacing="1.5">
                  <textPath href="#pm-ring" textLength="276" lengthAdjust="spacing">
                    BÉJAÏA ★ ALGÉRIE ★ EN CARÉNAGE ★
                  </textPath>
                </text>
                <text x="62" y="64" textAnchor="middle" fontSize="19">
                  {pmDay}
                </text>
                <text x="62" y="79" textAnchor="middle" fontSize="9.5" letterSpacing="1">
                  {pmMonth}
                </text>
              </svg>

              <div className={s.cornerStamp} aria-hidden="true">
                <span className={s.perf}>
                  <span className={s.stampFace}>
                    <Image src="/logo.png" alt="" width={1024} height={509} className="h-auto w-full" />
                    <i>Béjaïa</i>
                    <b>DZ · 2026</b>
                  </span>
                </span>
              </div>
            </figure>
          </div>
        </section>

        {/* ============ Harbour bulletin ============ */}
        <section className={cn(s.wrap, s.harbor)} aria-labelledby="harbor-title">
          <div className={s.harborHead}>
            <div>
              <p className={cn(s.eyebrow, s.i18n)}>{t.boardTag}</p>
              <h2 id="harbor-title" className={cn(s.h2, s.i18n)}>
                {t.boardTitle}
              </h2>
            </div>
            <p className={cn(s.sub, s.i18n)}>{t.boardSub}</p>
          </div>

          <ul className={s.stamps}>
            {STAMPS.map(({ key, img }, i) => (
              <li key={key}>
                <a className={s.stampCard} href={waLink(t.waItem.replace("{x}", t[key]))} target="_blank" rel="noopener noreferrer">
                  <span className={s.paper}>
                    <span className={s.perf}>
                      <Image src={img} alt="" width={480} height={600} sizes="(max-width: 640px) 45vw, 200px" />
                    </span>
                    <span className={s.value}>N°{i + 1}</span>
                  </span>
                  <span className={cn(s.stampName, s.i18n)}>{t[key]}</span>
                  <span className={s.status}>
                    <span className={s.i18n}>{t.open}</span>{" "}
                    <span className={s.go} aria-hidden="true">
                      →
                    </span>
                  </span>
                </a>
              </li>
            ))}
            <li className={s.docked}>
              <div className={s.stampCard}>
                <span className={s.paper}>
                  <span className={s.perf}>
                    <Image src="/maintenance/stamp-carenage.webp" alt="" width={480} height={600} sizes="(max-width: 640px) 45vw, 200px" />
                  </span>
                  <span className={s.value}>N°5</span>
                  <span className={cn(s.overprint, s.i18n)}>{t.overprint}</span>
                </span>
                <span className={cn(s.stampName, s.i18n)}>{t.s5}</span>
                <span className={s.status}>
                  <span className={s.i18n}>{t.docked}</span>
                </span>
              </div>
            </li>
          </ul>
        </section>
      </main>

      {/* ============ Footer ============ */}
      <footer className={cn(s.wrap, s.foot)}>
        <div className={s.seaLine} aria-hidden="true">
          <div className={s.sailboat}>
            <svg viewBox="0 0 34 34" width="34" height="34" fill="none">
              <path d="M17 3 L17 24 L6 24 Z" fill="var(--c-ocean)" />
              <path d="M19 8 L19 24 L27 24 Z" fill="var(--c-sun)" />
              <path d="M3 26 H31 L27 31 H7 Z" fill="var(--c-ocean)" />
            </svg>
          </div>
          <svg className={s.wave} viewBox="0 0 1200 40" preserveAspectRatio="none" fill="none">
            <path
              d="M0 22 C 120 8, 220 34, 340 22 S 560 8, 680 20 S 900 34, 1020 20 S 1160 10, 1200 16"
              stroke="var(--c-ocean)"
              strokeWidth="2.5"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M0 32 C 140 22, 260 40, 400 30 S 640 20, 780 30 S 1020 40, 1200 28"
              stroke="var(--c-soft)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeDasharray="2 7"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>

        <div className={s.footRow}>
          <p className={s.coords}>
            <Compass aria-hidden="true" />
            <span className={s.num} dir="ltr">
              36°45′05″N · 5°05′20″E
            </span>
            <span aria-hidden="true">—</span>
            <span className={s.i18n}>{t.port}</span>
          </p>

          <div className={s.socials}>
            <span className={s.i18n}>{t.follow}</span>
            <ul>
              <li>
                <a href="https://www.instagram.com/safar_dz/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="20" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r=".6" fill="currentColor" />
                  </svg>
                </a>
              </li>
              <li>
                <a href="https://www.facebook.com/profile.php?id=61590829494331" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.86.25-1.45 1.48-1.45h1.57V4.47c-.27-.04-1.2-.12-2.29-.12-2.27 0-3.82 1.38-3.82 3.93v2.22H8v3h2.44V21h3.06z" />
                  </svg>
                </a>
              </li>
              <li>
                <a href="https://www.tiktok.com/@safar.dz" target="_blank" rel="noopener noreferrer" aria-label="TikTok">
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.6 2.6 0 0 1-2.59-2.6 2.6 2.6 0 0 1 3.37-2.48V9.66a5.73 5.73 0 0 0-.78-.05A5.69 5.69 0 0 0 4.17 15.3 5.69 5.69 0 0 0 9.86 21a5.69 5.69 0 0 0 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.25-1.48z" />
                  </svg>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-5 shrink-0">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.05 21.5h-.01a9.43 9.43 0 0 1-4.8-1.32l-.35-.2-3.57.93.96-3.48-.23-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.24-9.43 9.45-9.43 2.52 0 4.89.99 6.67 2.77a9.37 9.37 0 0 1 2.76 6.67c0 5.2-4.24 9.44-9.44 9.44zm8.04-17.48A11.3 11.3 0 0 0 12.05.7C5.78.7.68 5.8.68 12.06c0 2 .52 3.96 1.52 5.68L.6 23.6l6.01-1.58a11.33 11.33 0 0 0 5.43 1.38h.01c6.26 0 11.36-5.1 11.36-11.36 0-3.03-1.18-5.89-3.32-8.03z" />
    </svg>
  );
}
