import { useMemo, useState } from 'react';
import {
  AlertTriangle, ArrowDownRight, ArrowUpRight, CalendarRange, CheckCircle2, ChevronRight,
  Gauge, Layers, PackageSearch, Search, Sparkles, Target, TrendingDown,
} from 'lucide-react';
import {
  convertRow, formatCompactRupiah, formatDateId, formatDateRangeFullLabel, formatMonthId, formatQty,
  formatSignedQty, type StockDataset, type StockRow, type SummaryResult, type ViewScope,
} from '../../lib/stockOpname';

const rp = (v: number) => `${v < -0.5 ? '−' : v > 0.5 ? '+' : ''}${formatCompactRupiah(Math.abs(v))}`;
const tone = (v: number) => (v < -0.5 ? 'neg' : v > 0.5 ? 'pos' : 'zero');
const dayNum = (d: string) => Number(d.slice(8));

export interface StockViewProps {
  summary: SummaryResult;
  data: StockDataset;
  activeMonth: string;
  allMonths: string[];
  viewScope: ViewScope;
  activeDay: string;
  activeRange: { start: string; end: string };
  onSetScope: (s: ViewScope) => void;
  onSelectDay: (d: string) => void;
  onSelectMonth: (m: string) => void;
  onOpenRangePicker: () => void;
}

function periodLabel(p: StockViewProps) {
  if (p.viewScope === 'day') return formatDateId(p.activeDay);
  if (p.viewScope === 'range') return formatDateRangeFullLabel(p.activeRange.start, p.activeRange.end);
  return formatMonthId(p.activeMonth);
}

function PeriodControls(p: StockViewProps) {
  return (
    <div className="v2-controls">
      <div className="v2-seg">
        {(['range', 'day'] as ViewScope[]).map((s) => (
          <button key={s} type="button" className={p.viewScope === s ? 'is-on' : ''} onClick={() => p.onSetScope(s)}>
            {s === 'range' ? 'Rentang' : '1 Hari'}
          </button>
        ))}
      </div>
      <button type="button" className="v2-ghost" onClick={p.onOpenRangePicker}>
        <CalendarRange className="w-4 h-4" /> {periodLabel(p)}
      </button>
      {p.allMonths.length > 1 && (
        <div className="v2-seg">
          {p.allMonths.map((m) => (
            <button key={m} type="button" className={m === p.activeMonth ? 'is-on' : ''} onClick={() => p.onSelectMonth(m)}>
              {formatMonthId(m).slice(0, 3)} {m.slice(2, 4)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Kpi({ icon, label, value, sub, kind }: { icon: React.ReactNode; label: string; value: string; sub: string; kind: string }) {
  return (
    <div className={`v2-kpi v2-${kind}`}>
      <div className="v2-kpi-icon">{icon}</div>
      <div className="v2-kpi-label">{label}</div>
      <div className="v2-kpi-value">{value}</div>
      <div className="v2-kpi-sub">{sub}</div>
    </div>
  );
}

/* =================== HARIAN =================== */
export function HarianV2(p: StockViewProps) {
  const s = p.summary;
  const [filter, setFilter] = useState<'diff' | 'neg' | 'pos' | 'all'>('diff');
  const [q, setQ] = useState('');

  const accuracy = s.totalRowsCount ? Math.round((s.totalPasRowsCount / s.totalRowsCount) * 100) : 0;
  const maxAbs = Math.max(1, ...s.dailyStats.map((d) => Math.max(Math.abs(d.negVal), d.posVal)));
  const activeSet = new Set(s.activeDates);

  const rows = useMemo(() => {
    if (p.viewScope === 'day') {
      return (p.data[p.activeDay] ?? []).map((r: StockRow) => {
        const c = convertRow(r);
        return { name: c[0], unit: c[1], sys: c[2], fis: c[3], qty: c[4], val: c[6], cat: c[8] ?? '' };
      });
    }
    return Object.values(s.productMap).map((ps) => {
      const unit = Object.keys(ps.qtyByUnit)[0] ?? '';
      return { name: ps.name, unit, sys: NaN, fis: NaN, qty: ps.qtyByUnit[unit] ?? 0, val: ps.netVal, cat: ps.category };
    });
  }, [p.viewScope, p.activeDay, p.data, s.productMap]);

  const shown = rows
    .filter((r) => (filter === 'neg' ? r.val < -0.5 : filter === 'pos' ? r.val > 0.5 : filter === 'diff' ? Math.abs(r.val) > 0.5 : true))
    .filter((r) => !q || r.name.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => a.val - b.val);

  const catMax = Math.max(1, ...s.categoryStats.map((c) => Math.abs(c.negVal)));

  return (
    <div className="v2-grid">
      {/* HERO */}
      <section className="v2-hero v2-span-full">
        <div className="v2-hero-glow" />
        <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <div className="v2-eyebrow"><Sparkles className="w-3.5 h-3.5" /> Selisih bersih · {periodLabel(p)}</div>
            <div className={`v2-hero-num v2-t-${tone(s.netTotal)}`}>{rp(s.netTotal)}</div>
            <p className="v2-hero-sub">
              {s.branchName || 'Outlet'} · {s.activeDates.length} hari dihitung · {s.totalRowsCount.toLocaleString('id-ID')} baris barang
            </p>
          </div>
          <PeriodControls {...p} />
        </div>
      </section>

      {/* KPIs */}
      <div className="v2-kpis v2-span-full">
        <Kpi kind="neg" icon={<ArrowDownRight />} label="Total Minus" value={rp(s.totalNeg)} sub={`${s.negProductCount} barang kurang`} />
        <Kpi kind="pos" icon={<ArrowUpRight />} label="Total Lebih" value={rp(s.totalPos)} sub={`${s.posProductCount} barang lebih`} />
        <Kpi kind="ok" icon={<CheckCircle2 />} label="Barang Pas" value={String(s.pasProductCount)} sub="tanpa selisih" />
        <Kpi kind="acc" icon={<Gauge />} label="Akurasi Hitung" value={`${accuracy}%`} sub="baris cocok dengan sistem" />
      </div>

      {/* CALENDAR HEATMAP */}
      <section className="v2-panel">
        <header className="v2-panel-head"><h3>Peta Hari</h3><span>klik tanggal untuk detail</span></header>
        <div className="v2-cal">
          {s.allMonthDates.map((d) => {
            const st = s.dailyStats.find((x) => x.date === d);
            const intensity = st ? Math.min(1, Math.abs(st.negVal) / maxAbs) : 0;
            const isActive = p.viewScope === 'day' ? d === p.activeDay : activeSet.has(d);
            return (
              <button
                key={d}
                type="button"
                onClick={() => { p.onSelectDay(d); p.onSetScope('day'); }}
                className={`v2-cal-cell ${isActive ? 'is-active' : ''}`}
                style={{ ['--heat' as string]: intensity }}
                title={st ? `${formatDateId(d)} · ${rp(st.negVal + st.posVal)}` : formatDateId(d)}
              >
                <b>{dayNum(d)}</b>
                <small>{st ? formatCompactRupiah(Math.abs(st.negVal)).replace('Rp', '') : '–'}</small>
              </button>
            );
          })}
        </div>
      </section>

      {/* DAILY BARS */}
      <section className="v2-panel v2-span-2">
        <header className="v2-panel-head"><h3>Arus Selisih Harian</h3><span><i className="v2-lg v2-lg-neg" /> minus <i className="v2-lg v2-lg-pos" /> lebih</span></header>
        <div className="v2-bars">
          {s.dailyStats.map((d) => (
            <button key={d.date} type="button" className="v2-bar-col" onClick={() => { p.onSelectDay(d.date); p.onSetScope('day'); }}>
              <span className="v2-bar-up"><i style={{ height: `${(d.posVal / maxAbs) * 100}%` }} /></span>
              <span className="v2-bar-down"><i style={{ height: `${(Math.abs(d.negVal) / maxAbs) * 100}%` }} /></span>
              <small>{dayNum(d.date)}</small>
            </button>
          ))}
        </div>
      </section>

      {/* LEADERBOARD */}
      <section className="v2-panel">
        <header className="v2-panel-head"><h3><TrendingDown className="w-4 h-4 inline" /> Top Minus</h3><span>{periodLabel(p)}</span></header>
        <ol className="v2-rank">
          {s.topDeficits.slice(0, 6).map((it, i) => (
            <li key={it.name}>
              <span className="v2-rank-n">{String(i + 1).padStart(2, '0')}</span>
              <span className="flex-1 min-w-0"><b className="truncate block">{it.name}</b><small>{it.category || '—'} · {it.negDays} hari minus</small></span>
              <span className="v2-t-neg font-bold">{rp(it.netVal)}</span>
            </li>
          ))}
          {!s.topDeficits.length && <li className="v2-empty">Tidak ada barang minus 🎉</li>}
        </ol>
      </section>

      {/* CATEGORIES */}
      <section className="v2-panel v2-span-2">
        <header className="v2-panel-head"><h3><Layers className="w-4 h-4 inline" /> Kategori</h3><span>{s.categoryStats.length} kategori</span></header>
        <div className="v2-cats">
          {s.categoryStats.map((c) => (
            <div key={c.category} className="v2-cat">
              <div className="flex justify-between gap-2 text-sm"><b className="truncate">{c.category || 'Lainnya'}</b><span className={`v2-t-${tone(c.netVal)} font-bold`}>{rp(c.netVal)}</span></div>
              <div className="v2-track"><i style={{ width: `${(Math.abs(c.negVal) / catMax) * 100}%` }} /></div>
              <small>{c.diffItems}/{c.totalItems} barang selisih</small>
            </div>
          ))}
        </div>
      </section>

      {/* TABLE */}
      <section className="v2-panel v2-span-full">
        <header className="v2-panel-head flex-wrap gap-3">
          <h3>Rincian Barang · {periodLabel(p)}</h3>
          <div className="flex flex-wrap items-center gap-2">
            <div className="v2-seg">
              {([['diff', 'Selisih'], ['neg', 'Minus'], ['pos', 'Lebih'], ['all', 'Semua']] as const).map(([k, l]) => (
                <button key={k} type="button" className={filter === k ? 'is-on' : ''} onClick={() => setFilter(k)}>{l}</button>
              ))}
            </div>
            <label className="v2-search"><Search className="w-4 h-4" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari barang…" /></label>
          </div>
        </header>
        <div className="v2-table-wrap">
          <table className="v2-table">
            <thead><tr><th>Barang</th><th>Kategori</th>{p.viewScope === 'day' && <><th className="r">Sistem</th><th className="r">Fisik</th></>}<th className="r">Selisih</th><th className="r">Nilai</th></tr></thead>
            <tbody>
              {shown.slice(0, 200).map((r, i) => (
                <tr key={r.name + i}>
                  <td><b>{r.name}</b></td>
                  <td><span className="v2-tag">{r.cat || '—'}</span></td>
                  {p.viewScope === 'day' && <><td className="r">{formatQty(r.sys)} {r.unit}</td><td className="r">{formatQty(r.fis)} {r.unit}</td></>}
                  <td className={`r v2-t-${tone(r.qty)}`}>{formatSignedQty(r.qty)} {r.unit}</td>
                  <td className={`r font-bold v2-t-${tone(r.val)}`}>{rp(r.val)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!shown.length && <div className="v2-empty">Tidak ada barang untuk filter ini.</div>}
        </div>
      </section>
    </div>
  );
}

/* =================== BARANG =================== */
export function BarangV2(p: StockViewProps & { selected: string; onSelect: (n: string) => void }) {
  const s = p.summary;
  const [q, setQ] = useState('');
  const [f, setF] = useState<'all' | 'neg' | 'pos' | 'pas'>('neg');
  const products = useMemo(() => {
    return Object.values(s.productMap)
      .filter((x) => (f === 'neg' ? x.netVal < -0.5 : f === 'pos' ? x.netVal > 0.5 : f === 'pas' ? Math.abs(x.netVal) <= 0.5 : true))
      .filter((x) => !q || `${x.name} ${x.code} ${x.category}`.toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => (f === 'pos' ? b.netVal - a.netVal : a.netVal - b.netVal));
  }, [s.productMap, q, f]);
  const sel = s.productMap[p.selected] ?? products[0] ?? null;

  const timeline = useMemo(() => {
    if (!sel) return [];
    const out: { date: string; row: StockRow }[] = [];
    for (const d of s.activeDates) for (const r of p.data[d] ?? []) if (r[0] === sel.name) out.push({ date: d, row: convertRow(r) });
    return out;
  }, [sel, s.activeDates, p.data]);
  const tMax = Math.max(1, ...timeline.map((t) => Math.abs(t.row[6])));
  const listMax = Math.max(1, ...products.map((x) => Math.abs(x.netVal)));

  return (
    <div className="v2-grid">
      <section className="v2-hero v2-span-full">
        <div className="v2-hero-glow" />
        <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <div className="v2-eyebrow"><PackageSearch className="w-3.5 h-3.5" /> Penjelajah Barang · {periodLabel(p)}</div>
            <div className="v2-hero-num">{Object.keys(s.productMap).length}<span className="v2-hero-unit"> barang</span></div>
            <p className="v2-hero-sub"><span className="v2-t-neg">{s.negProductCount} minus</span> · <span className="v2-t-pos">{s.posProductCount} lebih</span> · {s.pasProductCount} pas</p>
          </div>
          <PeriodControls {...p} />
        </div>
      </section>

      <aside className="v2-panel v2-explorer-list">
        <label className="v2-search w-full"><Search className="w-4 h-4" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama, kode, kategori…" /></label>
        <div className="v2-seg w-full mt-3">
          {([['neg', 'Minus'], ['pos', 'Lebih'], ['pas', 'Pas'], ['all', 'Semua']] as const).map(([k, l]) => (
            <button key={k} type="button" className={`flex-1 ${f === k ? 'is-on' : ''}`} onClick={() => setF(k)}>{l}</button>
          ))}
        </div>
        <div className="v2-plist">
          {products.map((x) => (
            <button key={x.name} type="button" onClick={() => p.onSelect(x.name)} className={`v2-pitem ${sel?.name === x.name ? 'is-active' : ''}`}>
              <span className="min-w-0 flex-1 text-left">
                <b className="block truncate">{x.name}</b>
                <span className="v2-pbar"><i className={`v2-bg-${tone(x.netVal)}`} style={{ width: `${(Math.abs(x.netVal) / listMax) * 100}%` }} /></span>
              </span>
              <span className={`text-xs font-bold v2-t-${tone(x.netVal)}`}>{rp(x.netVal)}</span>
              <ChevronRight className="w-4 h-4 opacity-40" />
            </button>
          ))}
          {!products.length && <div className="v2-empty">Tidak ada barang.</div>}
        </div>
      </aside>

      <section className="v2-span-2 flex flex-col gap-4">
        {sel ? (
          <>
            <div className="v2-panel v2-detail-head">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <div className="v2-eyebrow">{sel.code || 'Tanpa kode'} · {sel.category || '—'}{sel.subcategory ? ` · ${sel.subcategory}` : ''}</div>
                  <h2 className="v2-detail-title">{sel.name}</h2>
                  <p className="v2-hero-sub">{sel.location || 'Gudang'} · harga terakhir {formatCompactRupiah(sel.lastUnitPrice)}/unit</p>
                </div>
                <div className={`v2-detail-num v2-t-${tone(sel.netVal)}`}>{rp(sel.netVal)}</div>
              </div>
              <div className="v2-kpis mt-5">
                <Kpi kind="neg" icon={<AlertTriangle />} label="Hari Minus" value={String(sel.negDays)} sub={rp(sel.negVal)} />
                <Kpi kind="pos" icon={<ArrowUpRight />} label="Hari Lebih" value={String(sel.posDays)} sub={rp(sel.posVal)} />
                <Kpi kind="ok" icon={<Target />} label="Hari Pas" value={String(sel.pasDays)} sub={`dari ${sel.totalDays} hari`} />
                <Kpi kind="acc" icon={<Layers />} label="Selisih Qty" value={Object.entries(sel.qtyByUnit).map(([u, v]) => `${formatSignedQty(v)} ${u}`).join(' · ') || '0'} sub="akumulasi periode" />
              </div>
            </div>

            <div className="v2-panel">
              <header className="v2-panel-head"><h3>Riwayat Nilai Selisih</h3><span>{timeline.length} catatan</span></header>
              <div className="v2-bars v2-bars-mid">
                {timeline.map((t) => (
                  <div key={t.date} className="v2-bar-col" title={`${formatDateId(t.date)} · ${rp(t.row[6])}`}>
                    <span className="v2-bar-up"><i style={{ height: `${(Math.max(0, t.row[6]) / tMax) * 100}%` }} /></span>
                    <span className="v2-bar-down"><i style={{ height: `${(Math.max(0, -t.row[6]) / tMax) * 100}%` }} /></span>
                    <small>{dayNum(t.date)}</small>
                  </div>
                ))}
              </div>
            </div>

            <div className="v2-panel">
              <header className="v2-panel-head"><h3>Catatan per Tanggal</h3></header>
              <div className="v2-timeline">
                {timeline.slice().reverse().map((t) => (
                  <div key={t.date} className="v2-tl-item">
                    <span className={`v2-tl-dot v2-bg-${tone(t.row[6])}`} />
                    <div className="v2-tl-date">{formatDateId(t.date)}</div>
                    <div className="v2-tl-body">
                      <span>Sistem <b>{formatQty(t.row[2])}</b></span>
                      <span>Fisik <b>{formatQty(t.row[3])}</b></span>
                      <span className={`v2-t-${tone(t.row[4])}`}>Selisih <b>{formatSignedQty(t.row[4])} {t.row[1]}</b></span>
                    </div>
                    <div className={`v2-tl-val v2-t-${tone(t.row[6])}`}>{rp(t.row[6])}</div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="v2-panel v2-empty">Pilih barang di sebelah kiri.</div>
        )}
      </section>
    </div>
  );
}
