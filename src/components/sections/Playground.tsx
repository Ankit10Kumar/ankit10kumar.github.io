"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Play, RotateCcw, Send, Zap } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { ParticleRing, type ParticleRingHandle } from "@/components/particles/ParticleRing";

type Entry = { id: number; at: number; time: string; status: 200 | 429; latency: number; remaining: number; retryAfter?: number };

const ENDPOINT = "/api/v1/orders";
const BURST = 15;
const ROW_PX = 24; // matches leading-6
const LOG_TTL_MS = 5000; // after this long, entries start clearing
const CLEAR_EVERY_MS = 450; // ...one at a time, at this pace
const STRIP_LEN = 60;

function stamp(d = new Date()) {
  return d.toTimeString().slice(0, 8) + "." + String(d.getMilliseconds()).padStart(3, "0");
}

export function Playground() {
  const [capacity, setCapacity] = useState(10);
  const [rate, setRate] = useState(2);
  const bucket = useRef({ tokens: 10, last: 0 });
  const [tokens, setTokens] = useState(10);
  // The log is a live tail: only rows that fit are kept, and they expire one by one.
  const [log, setLog] = useState<Entry[]>([]);
  const [last, setLast] = useState<Entry | null>(null);
  const [strip, setStrip] = useState<(200 | 429)[]>([]);
  const [totals, setTotals] = useState({ ok: 0, limited: 0 });
  const maxRows = useRef(8);
  const logBoxRef = useRef<HTMLDivElement>(null);
  const [bursting, setBursting] = useState(false);
  const seq = useRef(0);
  const ringRef = useRef<ParticleRingHandle>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const capId = useId();
  const rateId = useId();

  /** Lazily refill based on elapsed time, exactly like a server-side implementation would. */
  const refill = useCallback(() => {
    const now = performance.now();
    const b = bucket.current;
    if (!b.last) b.last = now;
    b.tokens = Math.min(capacity, b.tokens + ((now - b.last) / 1000) * rate);
    b.last = now;
    return b.tokens;
  }, [capacity, rate]);

  // Animate the bucket only while the section is on screen.
  useEffect(() => {
    let raf = 0;
    let visible = false;
    const loop = () => {
      setTokens(refill());
      if (visible) raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) {
        bucket.current.last = performance.now() - 16;
        raf = requestAnimationFrame(loop);
      }
    });
    if (rootRef.current) io.observe(rootRef.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [refill]);

  useEffect(() => {
    bucket.current.tokens = Math.min(bucket.current.tokens, capacity);
  }, [capacity]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Fit the tail to the panel height.
  useEffect(() => {
    const el = logBoxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      maxRows.current = Math.max(3, Math.floor((e.contentRect.height - ROW_PX) / ROW_PX));
      setLog((l) => (l.length > maxRows.current ? l.slice(-maxRows.current) : l));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Once entries are older than LOG_TTL_MS, clear the oldest one per tick.
  useEffect(() => {
    if (!log.length) return;
    const id = window.setInterval(() => {
      setLog((l) => (l.length && Date.now() - l[0].at > LOG_TTL_MS ? l.slice(1) : l));
    }, CLEAR_EVERY_MS);
    return () => clearInterval(id);
  }, [log.length]);

  const send = useCallback(() => {
    const t = refill();
    const ok = t >= 1;
    ringRef.current?.pulse(ok ? "ok" : "limited");
    if (ok) bucket.current.tokens -= 1;
    const remaining = Math.floor(bucket.current.tokens);
    const entry: Entry = {
      id: ++seq.current,
      at: Date.now(),
      time: stamp(),
      status: ok ? 200 : 429,
      latency: ok ? 8 + Math.round(Math.random() * 30) : 1 + Math.round(Math.random() * 2),
      remaining,
      retryAfter: ok ? undefined : Math.max(0.1, (1 - t) / rate),
    };
    setTokens(bucket.current.tokens);
    setLog((l) => [...l, entry].slice(-maxRows.current));
    setLast(entry);
    setStrip((s) => [...s, entry.status].slice(-STRIP_LEN));
    setTotals((c) => (ok ? { ...c, ok: c.ok + 1 } : { ...c, limited: c.limited + 1 }));
  }, [refill, rate]);

  const burst = () => {
    setBursting(true);
    for (let i = 0; i < BURST; i++) {
      timers.current.push(window.setTimeout(() => send(), i * 45));
    }
    timers.current.push(window.setTimeout(() => setBursting(false), BURST * 45 + 50));
  };

  const reset = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setBursting(false);
    bucket.current = { tokens: capacity, last: performance.now() };
    setTokens(capacity);
    setLog([]);
    setLast(null);
    setStrip([]);
    setTotals({ ok: 0, limited: 0 });
  };

  const { ok, limited } = totals;
  const total = ok + limited;
  const whole = Math.floor(tokens);
  const partial = tokens - whole;

  return (
    <section id="playground" aria-labelledby="playground-heading" className="section-y relative border-t border-line/60">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[400px] bg-[radial-gradient(ellipse_50%_60%_at_50%_0%,rgb(72_223_160/0.06),transparent)]" aria-hidden="true" />
      <div className="container-page relative" ref={rootRef}>
        <SectionHeader
          id="playground-heading"
          index="05"
          eyebrow="Interactive playground"
          title={
            <>
              Try to break my <span className="text-gradient">rate limiter.</span>
            </>
          }
          description="A token-bucket rate limiter, the same algorithm I use at the API edge, running live in your browser. Send requests, fire a burst, and watch tokens drain and refill."
        />

        <Reveal className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
          {/* Terminal */}
          <div className="card flex min-w-0 flex-col overflow-hidden bg-[#080B12] font-mono">
            <div className="flex items-center gap-2 border-b border-line px-4 py-3">
              <span className="size-3 rounded-full bg-[#ff5f57]/80" aria-hidden="true" />
              <span className="size-3 rounded-full bg-[#febc2e]/80" aria-hidden="true" />
              <span className="size-3 rounded-full bg-[#28c840]/80" aria-hidden="true" />
              <span className="ml-3 truncate text-xs text-subtle">ankit@edge: ~/rate-limiter — token-bucket</span>
            </div>

            <div className="flex flex-col gap-3 border-b border-line px-4 py-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="rounded-md bg-success/15 px-2 py-1 text-xs font-medium text-success">GET</span>
                <code className="min-w-0 flex-1 truncate text-sm text-fg">
                  <span className="hidden text-subtle sm:inline">http://localhost:8080</span>
                  <span className="text-cyan">{ENDPOINT}</span>
                </code>
                <span className="hidden font-mono text-[11px] text-subtle sm:inline">limit {capacity} · {rate}/s</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={send} className="flex-1 sm:flex-none">
                  <Send className="size-3.5" aria-hidden="true" />
                  Send Request
                </Button>
                <Button size="sm" variant="secondary" onClick={burst} disabled={bursting} className="flex-1 sm:flex-none">
                  <Zap className="size-3.5 text-warn" aria-hidden="true" />
                  Burst ×{BURST}
                </Button>
                <Button size="sm" variant="ghost" onClick={reset} aria-label="Reset simulation">
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  <span className="sm:sr-only">Reset</span>
                </Button>
              </div>
            </div>

            {/* Request timeline strip */}
            <div className="flex h-8 items-end gap-[3px] border-b border-line px-4 py-2" aria-hidden="true">
              {Array.from({ length: STRIP_LEN }, (_, i) => {
                const s = strip[strip.length - STRIP_LEN + i];
                return <span key={i} className={cn("h-full flex-1 rounded-[2px] transition-colors", !s ? "bg-line/50" : s === 200 ? "bg-success/80" : "bg-warn/90")} />;
              })}
            </div>

            <div ref={logBoxRef} className="relative min-h-[240px] flex-1">
            <ol className="absolute inset-0 overflow-hidden px-4 py-3 text-[12.5px] leading-6" aria-label="Request log (live tail)">
              <AnimatePresence initial={false}>
                {log.length === 0 && (
                  <motion.li key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} className="absolute text-subtle">
                    <span className="text-success">$</span> {total ? "log clear · " : "waiting for requests… "}press <span className="text-fg">Send Request</span> or try a <span className="text-warn">Burst</span>.
                    <span className="ml-1 inline-block h-3.5 w-2 translate-y-0.5 animate-pulse bg-subtle/70" aria-hidden="true" />
                  </motion.li>
                )}
              </AnimatePresence>
              <AnimatePresence initial={false} mode="popLayout">
              {log.map((h) => (
                <motion.li
                  key={h.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10, filter: "blur(2px)" }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="flex gap-3 whitespace-nowrap"
                >
                  <span className="text-subtle">{h.time}</span>
                  <span className="hidden text-muted sm:inline">GET {ENDPOINT}</span>
                  <span className={h.status === 200 ? "text-success" : "text-warn"}>{h.status === 200 ? "200 OK" : "429 Too Many Requests"}</span>
                  <span className="text-subtle">{h.latency}ms</span>
                  {h.status === 200 ? <span className="text-subtle">rem={h.remaining}</span> : <span className="text-warn/80">retry={h.retryAfter!.toFixed(2)}s</span>}
                </motion.li>
              ))}
              </AnimatePresence>
            </ol>
            </div>

            <div className="mt-auto flex items-center justify-between border-t border-line px-4 py-2.5 text-xs text-subtle">
              <span>
                total <span className="text-fg">{total}</span>
              </span>
              <span>
                <span className="text-success">200</span> {ok}
              </span>
              <span>
                <span className="text-warn">429</span> {limited}
              </span>
              <span>
                success <span className="text-fg">{total ? Math.round((ok / total) * 100) : 100}%</span>
              </span>
            </div>
          </div>

          {/* Bucket + response */}
          <div className="flex min-w-0 flex-col gap-4">
            <div className="card p-5">
              <div className="flex items-baseline justify-between">
                <h3 className="label-mono text-subtle">Token bucket</h3>
                <span className="font-mono text-[11px] text-subtle">
                  <span className="text-success">●</span> 200 ripple · <span className="text-warn">●</span> 429 shudder
                </span>
              </div>
              <div className="relative -mx-5 mt-1 h-[220px]">
                <ParticleRing ref={ringRef} level={tokens / capacity} className="absolute inset-0" />
                <div className="absolute inset-0 grid place-items-center">
                  <p className="text-center font-mono">
                    <span className="block font-display text-5xl font-bold tracking-tight text-fg tabular-nums">{whole}</span>
                    <span className="mt-1 block text-xs text-subtle">of {capacity} tokens</span>
                  </p>
                </div>
              </div>
              <div
                className="mt-4 grid gap-1.5"
                style={{ gridTemplateColumns: `repeat(${Math.min(capacity, 10)}, minmax(0,1fr))` }}
                role="meter"
                aria-label="Tokens available"
                aria-valuemin={0}
                aria-valuemax={capacity}
                aria-valuenow={whole}
              >
                {Array.from({ length: capacity }, (_, i) => {
                  const fill = i < whole ? 1 : i === whole ? partial : 0;
                  return (
                    <span key={i} className="relative h-7 overflow-hidden rounded-md border border-line bg-bg">
                      <span
                        className={cn("absolute inset-x-0 bottom-0 rounded-[5px]", fill === 1 ? "bg-gradient-to-t from-primary to-cyan shadow-[0_0_14px_rgb(102_189_255/0.6)]" : "bg-primary/40")}
                        style={{ height: `${fill * 100}%` }}
                      />
                    </span>
                  );
                })}
              </div>
              <p className="mt-3 text-xs text-subtle">
                Refills at <span className="text-fg">{rate} token{rate > 1 ? "s" : ""}/s</span>. Each request costs 1 token; an empty bucket returns <span className="text-warn">429</span>.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-4">
                <label htmlFor={capId} className="block">
                  <span className="flex justify-between font-mono text-xs text-muted">
                    capacity <span className="text-fg">{capacity}</span>
                  </span>
                  <input id={capId} type="range" min={3} max={20} value={capacity} onChange={(e) => setCapacity(+e.target.value)} className="range mt-2 w-full" style={{ "--fill": `${((capacity - 3) / 17) * 100}%` } as React.CSSProperties} />
                </label>
                <label htmlFor={rateId} className="block">
                  <span className="flex justify-between font-mono text-xs text-muted">
                    refill/s <span className="text-fg">{rate}</span>
                  </span>
                  <input id={rateId} type="range" min={1} max={8} value={rate} onChange={(e) => setRate(+e.target.value)} className="range mt-2 w-full" style={{ "--fill": `${((rate - 1) / 7) * 100}%` } as React.CSSProperties} />
                </label>
              </div>
            </div>

            <div className="card relative min-h-[172px] overflow-hidden p-5 font-mono text-[12.5px]" aria-live="polite" aria-atomic="true">
              <h3 className="label-mono font-sans text-subtle">Last response</h3>
              <AnimatePresence mode="wait">
                {last ? (
                  <motion.div key={last.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="mt-3 space-y-1">
                    <p className={cn("text-sm font-medium", last.status === 200 ? "text-success" : "text-warn")}>
                      HTTP/1.1 {last.status} {last.status === 200 ? "OK" : "Too Many Requests"}
                    </p>
                    <p className="text-muted">
                      X-RateLimit-Limit: <span className="text-fg">{capacity}</span>
                    </p>
                    <p className="text-muted">
                      X-RateLimit-Remaining: <span className="text-fg">{last.remaining}</span>
                    </p>
                    {last.status === 429 ? (
                      <p className="text-muted">
                        Retry-After: <span className="text-warn">{Math.ceil(last.retryAfter!)}</span>
                      </p>
                    ) : (
                      <p className="text-muted">
                        Content-Type: <span className="text-fg">application/json</span>
                      </p>
                    )}
                  </motion.div>
                ) : (
                  <p className="mt-3 flex items-center gap-2 text-subtle">
                    <Play className="size-3.5" aria-hidden="true" /> No requests yet
                  </p>
                )}
              </AnimatePresence>
              <div
                className={cn(
                  "pointer-events-none absolute -right-10 -top-10 size-32 rounded-full blur-3xl transition-colors duration-300",
                  !last ? "bg-transparent" : last.status === 200 ? "bg-success/20" : "bg-warn/25",
                )}
                aria-hidden="true"
              />
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="mt-4 grid gap-4 md:grid-cols-3">
          {[
            { k: "01", t: "Refill lazily", b: "No background timers. On each request, add (elapsed × rate) tokens, capped at capacity. O(1) and cheap." },
            { k: "02", t: "Take or reject", b: "If a whole token is available, take it and serve 200. Otherwise reject with 429 and a Retry-After hint." },
            { k: "03", t: "Allow bursts, cap averages", b: "Capacity sets the burst size; refill rate sets the sustained throughput. In production the state lives in Redis, updated atomically with Lua." },
          ].map((s) => (
            <div key={s.k} className="card p-5">
              <p className="font-mono text-xs text-cyan">{s.k}</p>
              <h4 className="mt-2 font-semibold">{s.t}</h4>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.b}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
