"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Archivo } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUp,
  BadgePercent,
  Check,
  Clock,
  Eye,
  FileDown,
  RefreshCw,
  Search,
  ShieldCheck,
  Tag,
  X,
} from "lucide-react";
import { exams, featured, vendors } from "@/lib/featuredExams";
import { slugSegmentForUrl, categoryPathSegment } from "@/lib/productPaths";
import heroPhoto from "@/assets/landingassets/img2.jpeg";
import s from "./HomePage.module.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], display: "swap" });

const BENEFITS = [
  "100% Verified & Up-to-Date Prepmantras",
  "100% Money Back Guarantee",
  "24/7 Expert Support",
  "Free Updates for 3 Months",
  "Realistic Practice Test Interface",
];

const REASONS = [
  [FileDown, "PDF Download", "Downloadable PDF", "Questions & Answers", "100% original and verified IT Certification Prep for all exams. Download and study offline anytime."],
  [Tag, "Budget Friendly", "Affordable Price", "Best Value Guaranteed", "Premium exam materials at prices that never break the bank. Reasonable and accessible for everyone."],
  [ShieldCheck, "Risk Free", "Money Back", "100% Guarantee", "Zero risk to you. If our resources don't meet expectations, claim a full refund — no questions asked."],
  [Clock, "Always On", "24/7 Support", "Always Here for You", "Live customer support to keep your learning smooth and effortless, any hour of the day."],
  [RefreshCw, "90 Days Free", "Free Updates", "Up to 90 Days", "Stay current with free updates on all certification materials for a full 90 days post-purchase."],
  [Check, "100% Valid", "100% Valid Prep", "Verified & Accurate", "Every question and answer is validated by industry experts."],
  [Eye, "Try Free", "Free Sample", "Try Before You Buy", "Test drive our materials completely free before committing. Quality you can verify upfront."],
  [BadgePercent, "Limited Offer", "Special Discounts", "Limited Time Offers", "Exclusive deals on top-selling certification prep. Save big on the materials you need most."],
];

const CELLS = 12;
const BOARD = featured.filter((e) => !e.noCode && e.code.length <= CELLS);
const LETTERS = "ABCDEFGHJKLMNPRSTUVWXYZ0123456789";
const randomLetter = () => LETTERS[Math.floor(Math.random() * LETTERS.length)];
const cx = (...names) => names.filter(Boolean).join(" ");
const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Admins sometimes paste "Link: https://...", so keep only the address.
const cleanLink = (link) =>
  (String(link || "").match(/https?:[^ ]+/) || [])[0] ||
  (String(link || "").startsWith("/") ? link : "/itcertifications");

const plainText = (html) =>
  String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&rsquo;/g, "'")
    .replace(/ +/g, " ")
    .trim();

// Reads "Landing Content Section 1" from the admin panel. When it is still a list
// of "Step 1: ..." entries it gets the timeline design, otherwise it shows as written.
function readProcess(html) {
  const lines = String(html || "")
    .replace(/<li[^>]*>/gi, "\n* ")
    .replace(/<(?:br|[/](?:p|h[1-6]|li|div))[^>]*>/gi, "\n")
    .split("\n")
    .map(plainText)
    .filter(Boolean);
  const out = { title: "", steps: [], heading: "", points: [], close: "" };
  for (const line of lines) {
    const step = line.match(/^Step [0-9]+: *(.+)/i);
    if (step) out.steps.push({ title: step[1], text: "" });
    else if (line.startsWith("* ")) out.points.push(line.slice(2));
    else if (!out.steps.length) out.title = out.title || line;
    else if (!out.steps[out.steps.length - 1].text) out.steps[out.steps.length - 1].text = line;
    else if (!out.heading) out.heading = line;
    else out.close = (out.close + " " + line).trim();
  }
  return out.steps.length > 2 && out.points.length ? out : null;
}

function FlapRow({ exam }) {
  const target = exam.code.padEnd(CELLS);
  const [text, setText] = useState(target);
  const first = useRef(true);

  useEffect(() => {
    if (first.current || reducedMotion()) {
      first.current = false;
      setText(target);
      return;
    }
    let tick = 0;
    const id = setInterval(() => {
      tick += 1;
      setText(
        [...target]
          .map((c, i) => (c === " " || tick > 2 + i * 0.6 ? c : randomLetter()))
          .join(""),
      );
      if (tick > 10) clearInterval(id);
    }, 85);
    return () => clearInterval(id);
  }, [target]);

  return (
    <Link href={exam.href} prefetch={false} className={s.row} aria-label={exam.code + ", " + exam.name}>
      <span className={s.flaps} aria-hidden="true">
        {[...text].map((c, i) => (
          <i key={i + c} className={c === " " ? undefined : s.turn}>{c}</i>
        ))}
      </span>
      <span className={s.rowName}>{exam.name}</span>
    </Link>
  );
}

// One exam code at a time, like a departure board.
function ExamBoard() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const hold = useRef(false);

  useEffect(() => {
    if (!playing || reducedMotion()) return;
    const id = setInterval(() => {
      if (!hold.current && !document.hidden) setIndex((i) => (i + 1) % BOARD.length);
    }, 3200);
    return () => clearInterval(id);
  }, [playing]);

  return (
    <div
      className={s.board}
      onMouseEnter={() => (hold.current = true)}
      onMouseLeave={() => (hold.current = false)}
      onFocus={() => (hold.current = true)}
      onBlur={() => (hold.current = false)}
    >
      <FlapRow exam={BOARD[index]} />
      <button type="button" onClick={() => setPlaying(!playing)}>{playing ? "Pause" : "Play"}</button>
    </div>
  );
}

function HeroSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const words = query.trim().toLowerCase().split(" ").filter(Boolean);
  const matches = words.length
    ? exams
        .filter((e) => {
          const text = (e.vendor + " " + e.code + " " + e.name).toLowerCase();
          return words.every((word) => text.includes(word));
        })
        .slice(0, 5)
    : [];

  return (
    <form
      role="search"
      className={s.search}
      onSubmit={(e) => {
        e.preventDefault();
        router.push(matches[0]?.href || "/itcertifications");
      }}
    >
      <Search aria-hidden="true" />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Search exam code or name"
        placeholder="Try AZ-104 or SAP"
      />
      <button type="submit">Find exam</button>
      {words.length > 0 && (
        <ul>
          {matches.map((e) => (
            <li key={e.vendor + e.code}>
              <Link href={e.href} prefetch={false}><b>{e.code}</b><span>{e.name}</span></Link>
            </li>
          ))}
          {!matches.length && (
            <li><Link href="/itcertifications">No match here. Browse all exams</Link></li>
          )}
        </ul>
      )}
    </form>
  );
}

function ExamCard({ exam }) {
  const [code, setCode] = useState(exam.code);
  const timer = useRef(null);
  useEffect(() => () => clearInterval(timer.current), []);

  const scramble = () => {
    if (exam.noCode || reducedMotion()) return;
    let settled = 0;
    clearInterval(timer.current);
    timer.current = setInterval(() => {
      settled += 0.6;
      setCode(
        [...exam.code]
          .map((c, i) => (i < settled || "-_.".includes(c) ? c : randomLetter()))
          .join(""),
      );
      if (settled >= exam.code.length) clearInterval(timer.current);
    }, 32);
  };

  return (
    <Link href={exam.href} prefetch={false} onMouseEnter={scramble} className={cx(s.exam, exam.noCode && s.noCode)}>
      <span className={s.vendor}>{exam.vendor}</span>
      <strong className={s.code} aria-label={exam.code}>{code}</strong>
      <span className={s.name}>{exam.name}</span>
      <span className={s.go}>{exam.hasProduct ? "View Details" : "View " + exam.vendor + " exams"}</span>
    </Link>
  );
}

function ExamFinder() {
  const [vendor, setVendor] = useState("");
  const [all, setAll] = useState(false);
  const list = vendor ? exams.filter((e) => e.vendor === vendor) : all ? exams : featured;

  return (
    <>
      <h3>Exam codes by technology</h3>
      <div className={s.pills} role="group" aria-label="Filter by technology">
        {["", ...vendors].map((v) => (
          <button key={v} type="button" aria-pressed={vendor === v} onClick={() => setVendor(v)}>{v || "All"}</button>
        ))}
      </div>
      <div className={s.grid}>
        {list.map((exam) => <ExamCard key={exam.vendor + exam.code} exam={exam} />)}
      </div>
      {!vendor && !all && (
        <button type="button" className={cx(s.btn, s.alt, s.more)} onClick={() => setAll(true)}>
          Show all {exams.length} exams
        </button>
      )}
    </>
  );
}

// Counts up once, the first time it is seen.
function Count({ to, after = "" }) {
  const ref = useRef(null);
  const [value, setValue] = useState(to);
  useEffect(() => {
    if (reducedMotion()) return;
    let frame;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      const start = performance.now();
      const step = (now) => {
        const p = Math.min(1, Math.max(0, (now - start) / 1100));
        setValue(Math.round(to * (1 - (1 - p) ** 3)));
        if (p < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }, { threshold: 0.6 });
    seen.observe(ref.current);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [to]);
  return <b ref={ref}>{value}{after}</b>;
}

function Process({ html }) {
  const data = useMemo(() => readProcess(html), [html]);
  const ref = useRef(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!ref.current) return;
    if (reducedMotion()) {
      setProgress(1);
      return;
    }
    const update = () => {
      const box = ref.current.getBoundingClientRect();
      setProgress(Math.min(1, Math.max(0, (window.innerHeight * 0.65 - box.top) / (box.height - 60))));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [data]);

  if (!data) {
    return (
      <section className={s.band}>
        <div className={cx(s.w, s.raw)} dangerouslySetInnerHTML={{ __html: html }} />
      </section>
    );
  }
  return (
    <section className={cx(s.band, s.proc)}>
      <div className={s.w}>
        <div>
          <h2>{data.title}</h2>
          <ol className={s.steps} ref={ref} style={{ "--p": progress }}>
            {data.steps.map((step, i) => (
              <li key={step.title} className={progress > i / data.steps.length ? s.on : undefined}>
                <span className={s.num}>{i + 1}</span>
                <div><h3>{step.title}</h3><p>{step.text}</p></div>
              </li>
            ))}
          </ol>
        </div>
        <aside className={s.invest}>
          <h2>{data.heading}</h2>
          <ul>{data.points.map((point) => <li key={point}>{point}</li>)}</ul>
          <p>{data.close}</p>
          <Link href="/itcertifications" className={s.btn}>Browse All Exams</Link>
        </aside>
      </div>
    </section>
  );
}

function Announcement({ announcement }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  // At most once an hour for each visitor.
  useEffect(() => {
    if (!announcement?.active) return;
    let last = 0;
    try {
      last = Number(localStorage.getItem("announcementShownAt")) || 0;
    } catch {}
    if (Date.now() - last < 60 * 60 * 1000) return;
    const timer = setTimeout(() => {
      setOpen(true);
      try {
        localStorage.setItem("announcementShownAt", String(Date.now()));
      } catch {}
    }, parseFloat(announcement.delay || "1") * 1000);
    return () => clearTimeout(timer);
  }, [announcement]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm" onClick={close}>
      <div role="dialog" aria-modal="true" aria-label="Announcement" className="relative w-full max-w-lg rounded-2xl bg-white p-4 pt-16 shadow-2xl sm:p-8 sm:pt-16" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={close} aria-label="Close" className="absolute right-3 top-2.5 flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200">
          <X size={22} />
        </button>
        {announcement.imageUrl && <img src={announcement.imageUrl} alt="Announcement" className="h-auto w-full rounded-xl" />}
        {announcement.message && <p className="mt-5 text-center text-lg text-slate-700">{announcement.message}</p>}
      </div>
    </div>
  );
}

function ScrollTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 300);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (!show) return null;
  return (
    <button
      type="button"
      aria-label="Scroll to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="fixed bottom-20 right-4 z-40 rounded-xl bg-[#0e3f4b] p-3.5 text-white shadow-xl transition hover:scale-110 hover:bg-[#c4204f] md:bottom-24 md:right-7"
    >
      <ArrowUp size={20} strokeWidth={2.5} />
    </button>
  );
}

export default function HomePage({
  dumps = [],
  blogs = [],
  faqs = [],
  content1 = "",
  products = [],
  announcement = null,
}) {
  const popular = products.filter((p) => p.isPopular === true).slice(0, 6);
  const posts = [...blogs]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 3);

  return (
    <>
      <Announcement announcement={announcement} />
      <ScrollTop />
      <div className={cx(archivo.className, s.h)}>
        <section className={s.hero}>
          <div className={s.w}>
            <div className={s.pitch}>
              <h1>Pass Your IT Certification On the First Try</h1>
              <p className={s.lead}>
                Prepmantras offers industry-validated study materials, exam prep, and browser-based
                practice tests to help you get certified faster — and smarter.
              </p>
              <HeroSearch />
              <ul className={s.ticks}>
                {BENEFITS.map((item, i) => (
                  <li key={item} style={{ "--i": i }}><Check />{item}</li>
                ))}
              </ul>
              <div className={s.btns}>
                <Link href="/itcertifications" className={s.btn}>Browse All Exams</Link>
                <Link href="#trending" className={cx(s.btn, s.alt)}>View Trending</Link>
              </div>
            </div>
            <div className={s.stage}>
              <div className={s.photo}>
                {/* Cuts the photo to its circle plus the hair above it */}
                <svg width="0" height="0" aria-hidden="true">
                  <clipPath id="hero-cut" clipPathUnits="objectBoundingBox" transform="scale(.00135135)">
                    <circle cx="368" cy="412" r="263" />
                    <path d="M218 220V160L227 143 235 129 245 115 252 108 262 101 279 95H301L317 101 333 109 342 117 349 129 355 143 360 164V220Z" />
                    <path d="M392 205L402 171 414 157 426 147.5 440 142.5 452 140.5 465 143 477 149 488 157 500 171 509 188 512 205Z" />
                  </clipPath>
                </svg>
                <i className={s.orbit} />
                <Image
                  src={heroPhoto}
                  alt="Two certified professionals in business suits"
                  priority
                  sizes="(max-width: 1020px) 90vw, 560px"
                />
                <span className={s.seal} aria-hidden="true"><Check /></span>
                <span className={s.chipA}><ShieldCheck /><span><b>Money-back</b>Guarantee</span></span>
                <span className={s.chipB}><RefreshCw /><span><b>Free updates</b>For 3 months</span></span>
              </div>
              <ExamBoard />
            </div>
          </div>
        </section>

        <section id="trending" className={s.band}>
          <div className={s.w}>
            <div className={s.top}>
              <div>
                <h2>Popular Certification Exams</h2>
                <p className={s.lead}>Find your exam by code or technology</p>
              </div>
              <Link href="/itcertifications" className={cx(s.btn, s.alt)}>View All</Link>
            </div>
            <div className={s.feat}>
              {dumps.map((item) => (
                <a key={item._id} href={cleanLink(item.link)}>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <span className={s.go}>View Details</span>
                </a>
              ))}
            </div>
            <ExamFinder />
          </div>
        </section>

        {popular.length > 0 && (
          <section className={s.pop}>
            <div className={s.w}>
              <h2>Most Popular IT Certification Products</h2>
              <p className={s.lead}>Get certified with our premium exam preparation materials</p>
              <div className={s.slims}>
                {popular.map((p) => (
                  <Link
                    key={p._id}
                    className={s.slim}
                    prefetch={false}
                    href={"/itcertifications/" + categoryPathSegment(p.category) + "/" + slugSegmentForUrl(p.slug || p.title)}
                  >
                    <span><small>Popular</small><strong>{p.sapExamCode || p.title}</strong></span>
                    <span>{plainText(p.title)}</span>
                    <span className={s.go}>View details</span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {posts.length > 0 && (
          <section className={s.band}>
            <div className={s.w}>
              <h2>Latest Exam Tips & Insights</h2>
              <p className={s.lead}>Stay updated with the latest certification guides, study tips, and industry insights</p>
              <div className={s.posts}>
                {posts.map((b) => (
                  <Link key={b._id} href={"/blog/" + encodeURIComponent(b.category?.category || "all") + "/" + encodeURIComponent(b.slug || b.title)}>
                    {b.createdAt && (
                      <time dateTime={b.createdAt}>
                        {new Date(b.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "Asia/Kolkata" })}
                      </time>
                    )}
                    <h3>{b.title}</h3>
                    <p>{plainText(b.metaDescription)}</p>
                    <span className={s.go}>Read Article</span>
                  </Link>
                ))}
              </div>
              <Link href="/blogs" className={s.btn}>Explore All Blogs</Link>
            </div>
          </section>
        )}

        {content1 && <Process html={content1} />}

        <section className={s.band}>
          <div className={s.w}>
            <h2>Why Choose Prepmantras?</h2>
            <p className={s.lead}>Everything you need to pass your certification — the first time. 8 reasons to trust us.</p>
            <div className={s.stats}>
              <div><Count to={100} after="%" /><span>Verified Content</span></div>
              <div><b>24/7</b><span>Expert Support</span></div>
              <div><Count to={90} after="d" /><span>Free Updates</span></div>
              <div><Count to={vendors.length} /><span>Technologies</span></div>
            </div>
            <ul className={s.why}>
              {REASONS.map(([Icon, tag, title, sub, text]) => (
                <li key={title}>
                  <span className={s.icon}><Icon /></span>
                  <span className={s.tag}>{tag}</span>
                  <h3>{title}</h3>
                  <p className={s.sub}>{sub}</p>
                  <p className={s.text}>{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {faqs.length > 0 && (
          <section className={cx(s.band, s.faq)}>
            <div className={s.w}>
              <h2>Frequently Asked Questions</h2>
              <div>
                {faqs.map((faq, i) => (
                  <details key={faq._id} open={i === 0}>
                    <summary>{faq.question}</summary>
                    <p>{faq.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
