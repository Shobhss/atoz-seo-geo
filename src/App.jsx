import React, { useState, useMemo, useCallback } from 'react'
import { data } from './data.js'

// ─── Icons ──────────────────────────────────────
const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
  </svg>
)
const ChevronDown = () => <span style={{fontSize:'.65rem'}}>▼</span>
const ChevronUp = () => <span style={{fontSize:'.65rem'}}>▲</span>
const ChevronRight = () => <span style={{fontSize:'.65rem'}}>▶</span>

// ─── Helpers ────────────────────────────────────
const priorityOrder = { High: 0, Medium: 1, Low: 2 }
const kdColor = v => v >= 70 ? 'var(--red)' : v >= 40 ? 'var(--amber)' : 'var(--emerald)'

function exportCSV(headers, rows, filename) {
  const csv = [headers.join(','), ...rows.map(r => headers.map(h => {
    const v = r[h] ?? ''
    return typeof v === 'string' && (v.includes(',') || v.includes('"')) ? `"${v.replace(/"/g,'""')}"` : v
  }).join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
}

// ─── Components ─────────────────────────────────
function Badge({ type, children }) {
  return <span className={`badge ${type}`}>{children}</span>
}

function KDBar({ value }) {
  return (
    <div className="kd-bar">
      <span style={{ fontFamily: 'var(--mono)', fontSize: '.78rem' }}>{value}</span>
      <div className="kd-track">
        <div className="kd-fill" style={{ width: `${value}%`, background: kdColor(value) }} />
      </div>
    </div>
  )
}

function SortableTable({ columns, data: rows, expandable, expandContent }) {
  const [sortKey, setSortKey] = useState(null)
  const [sortDir, setSortDir] = useState('asc')
  const [expanded, setExpanded] = useState(null)

  const sorted = useMemo(() => {
    if (!sortKey) return rows
    return [...rows].sort((a, b) => {
      let va = a[sortKey], vb = b[sortKey]
      if (sortKey === 'Priority') { va = priorityOrder[va] ?? 9; vb = priorityOrder[vb] ?? 9 }
      if (typeof va === 'number' && typeof vb === 'number') return sortDir === 'asc' ? va - vb : vb - va
      va = String(va ?? '').toLowerCase(); vb = String(vb ?? '').toLowerCase()
      return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va)
    })
  }, [rows, sortKey, sortDir])

  const toggleSort = key => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {expandable && <th style={{width:30}}/>}
            {columns.map(col => (
              <th key={col.key} onClick={() => toggleSort(col.key)} className={sortKey === col.key ? 'sorted' : ''}>
                {col.label}
                {sortKey === col.key && <span className="arrow">{sortDir === 'asc' ? '▲' : '▼'}</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row, i) => (
            <React.Fragment key={i}>
              <tr onClick={() => expandable && setExpanded(expanded === i ? null : i)} style={expandable ? {cursor:'pointer'} : {}}>
                {expandable && <td>{expanded === i ? <ChevronDown/> : <ChevronRight/>}</td>}
                {columns.map(col => (
                  <td key={col.key} title={typeof row[col.key] === 'string' ? row[col.key] : undefined}>
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </td>
                ))}
              </tr>
              {expandable && expanded === i && (
                <tr className="detail-row">
                  <td colSpan={columns.length + 1}>{expandContent(row)}</td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ─── Tab Panels ─────────────────────────────────
function OverviewPanel() {
  const qw = data['Quick Wins'], lp = data['Landing Pages'], bc = data['Blog Content'], fq = data['FAQ Pages'], cg = data['Competitor Gap']
  const totalKw = qw.length + lp.length + bc.length + fq.length + cg.length
  const totalVol = [...qw, ...lp, ...bc, ...fq, ...cg].reduce((s, r) => s + (r['Search Volume'] || 0), 0)
  const highP = [...qw, ...lp, ...bc, ...fq, ...cg].filter(r => r.Priority === 'High').length
  const avgKD = Math.round([...qw, ...lp, ...bc, ...fq, ...cg].reduce((s, r) => s + (r['Keyword Difficulty'] || 0), 0) / totalKw)

  const breakdown = [
    { label: 'Quick Wins', count: qw.length, color: 'var(--accent)' },
    { label: 'Landing Pages', count: lp.length, color: 'var(--accent2)' },
    { label: 'Blog Content', count: bc.length, color: 'var(--emerald)' },
    { label: 'FAQ Pages', count: fq.length, color: 'var(--amber)' },
    { label: 'Competitor Gap', count: cg.length, color: 'var(--red)' },
  ]
  const maxCount = Math.max(...breakdown.map(b => b.count))

  const topKws = [
    { kw: 'car insurance delaware', vol: 1300, kd: 85 },
    { kw: 'auto insurance delaware', vol: 880, kd: 82 },
    { kw: 'independent insurance agent vs direct carrier', vol: 520, kd: 52 },
    { kw: 'cheapest auto insurance in delaware', vol: 520, kd: 68 },
    { kw: 'how to lower car insurance rates delaware', vol: 480, kd: 58 },
    { kw: 'best car insurance companies in delaware', vol: 480, kd: 62 },
    { kw: 'what does general liability insurance cover', vol: 450, kd: 45 },
    { kw: 'how much is car insurance in delaware', vol: 450, kd: 55 },
    { kw: 'affordable auto insurance delaware', vol: 420, kd: 65 },
    { kw: 'what is the minimum auto insurance in delaware', vol: 410, kd: 46 },
  ]

  return (
    <div className="fade-up">
      <div className="metrics">
        <div className="metric"><div className="label">Total Keywords</div><div className="value accent">{totalKw}</div></div>
        <div className="metric"><div className="label">Total Search Volume</div><div className="value">{totalVol.toLocaleString()}</div></div>
        <div className="metric"><div className="label">High Priority</div><div className="value" style={{color:'var(--red)'}}>{highP}</div></div>
        <div className="metric"><div className="label">Avg Keyword Difficulty</div><div className="value amber">{avgKD}</div></div>
        <div className="metric"><div className="label">Projected Growth</div><div className="value emerald">250-400%</div></div>
        <div className="metric"><div className="label">Projected Monthly Traffic</div><div className="value accent">7.5K-12K</div></div>
      </div>

      <div className="charts">
        <div className="chart-card">
          <h3>Keywords by Category</h3>
          {breakdown.map(b => (
            <div className="h-bar" key={b.label}>
              <div className="bar-label">{b.label}</div>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${(b.count / maxCount) * 100}%`, background: b.color }} />
              </div>
              <div className="bar-val">{b.count}</div>
            </div>
          ))}
        </div>

        <div className="chart-card">
          <h3>Top 10 Keywords by Search Volume</h3>
          {topKws.map(k => (
            <div className="h-bar" key={k.kw}>
              <div className="bar-label" title={k.kw}>{k.kw}</div>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${(k.vol / 1300) * 100}%`, background: kdColor(k.kd) }} />
              </div>
              <div className="bar-val">{k.vol.toLocaleString()}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="charts">
        <div className="chart-card">
          <h3>Recommended Action Plan</h3>
          <div className="action-plan">
            <div className="phase"><div className="phase-title">Phase 1 · Month 1</div><div className="phase-desc">Launch 21 Quick Win optimizations + 4 highest volume location pages</div></div>
            <div className="phase"><div className="phase-title">Phase 2 · Month 2–3</div><div className="phase-desc">Build remaining 43 landing pages across all service + location combos</div></div>
            <div className="phase"><div className="phase-title">Phase 3 · Month 2–4</div><div className="phase-desc">Create 81 blog posts — 2–3 per week, prioritizing high search volume topics</div></div>
            <div className="phase"><div className="phase-title">Phase 4 · Ongoing</div><div className="phase-desc">Develop FAQ clusters and update content quarterly based on performance</div></div>
          </div>
        </div>

        <div className="chart-card">
          <h3>Estimated Opportunity</h3>
          <div style={{display:'flex',flexDirection:'column',gap:14,marginTop:8}}>
            {[
              { label: 'Total Monthly Search Vol', val: '~32,400', color: 'var(--accent)' },
              { label: 'Current Captured Vol', val: '~1,942', color: 'var(--text3)' },
              { label: 'Uncaptured Opportunity', val: '~30,458', color: 'var(--emerald)' },
            ].map(m => (
              <div key={m.label} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'10px 14px',background:'var(--surface2)',borderRadius:8}}>
                <span style={{color:'var(--text2)',fontSize:'.82rem'}}>{m.label}</span>
                <span style={{fontFamily:'var(--mono)',fontWeight:700,fontSize:'1.1rem',color:m.color}}>{m.val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function DataPanel({ sheetKey, columns, expandFields }) {
  const [search, setSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState(null)
  const [intentFilter, setIntentFilter] = useState(null)
  const rows = data[sheetKey]

  const searchKey = columns[0].key

  const filtered = useMemo(() => {
    return rows.filter(r => {
      if (search && !String(r[searchKey] || '').toLowerCase().includes(search.toLowerCase())) return false
      if (priorityFilter && r.Priority !== priorityFilter) return false
      if (intentFilter && r.Intent !== intentFilter) return false
      return true
    })
  }, [rows, search, priorityFilter, intentFilter, searchKey])

  const intents = useMemo(() => [...new Set(rows.map(r => r.Intent).filter(Boolean))], [rows])
  const hasIntent = intents.length > 0
  const hasPriority = rows.some(r => r.Priority)

  const csvHeaders = columns.map(c => c.key)
  if (expandFields) expandFields.forEach(f => { if (!csvHeaders.includes(f.key)) csvHeaders.push(f.key) })

  return (
    <div className="fade-up">
      <div className="controls">
        <div className="search-box">
          <SearchIcon />
          <input placeholder="Search keywords..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        {hasPriority && ['High','Medium','Low'].map(p => (
          <button key={p} className={`filter-btn ${priorityFilter === p ? 'active' : ''}`}
            onClick={() => setPriorityFilter(priorityFilter === p ? null : p)}>
            <span className={`badge ${p.toLowerCase()}`}>{p}</span>
          </button>
        ))}
        {hasIntent && intents.map(intent => (
          <button key={intent} className={`filter-btn ${intentFilter === intent ? 'active' : ''}`}
            onClick={() => setIntentFilter(intentFilter === intent ? null : intent)}>
            {intent}
          </button>
        ))}
        <span className="result-count">{filtered.length} / {rows.length}</span>
        <button className="export-btn" onClick={() => exportCSV(csvHeaders, filtered, `${sheetKey}.csv`)}>Export CSV</button>
      </div>

      <SortableTable
        columns={columns}
        data={filtered}
        expandable={!!expandFields}
        expandContent={expandFields ? (row => (
          <div className="detail-content">
            {expandFields.map(f => (
              <div className="field" key={f.key}>
                <span className="lbl">{f.label}</span>
                <span className="val">{row[f.key] || '—'}</span>
              </div>
            ))}
          </div>
        )) : undefined}
      />
    </div>
  )
}

function CalendarPanel() {
  const items = data['Content Calendar']
  const weeks = [...new Set(items.map(i => i.Week))]

  return (
    <div className="fade-up">
      <div className="metrics" style={{marginBottom:20}}>
        <div className="metric"><div className="label">Total Content Pieces</div><div className="value accent">{items.length}</div></div>
        <div className="metric"><div className="label">Total Hours Est.</div><div className="value">{items.reduce((s,i) => s + (i['Estimated Time (Hours)'] || 0), 0)}</div></div>
        <div className="metric"><div className="label">Avg Priority Score</div><div className="value amber">{(items.reduce((s,i) => s + (i['Priority Score (1-10)'] || 0), 0) / items.length).toFixed(1)}</div></div>
        <div className="metric"><div className="label">Weeks Planned</div><div className="value emerald">{weeks.length}</div></div>
      </div>

      <div className="calendar-grid">
        {weeks.map(week => (
          <React.Fragment key={week}>
            <div className="cal-week">{week}</div>
            {items.filter(i => i.Week === week).map((item, j) => {
              const type = (item['Content Type'] || '').toLowerCase().replace(' page','')
              return (
                <div className={`cal-item ${type}`} key={j}>
                  <div className="cal-date">{item['Publish Date']}</div>
                  <div className={`cal-type ${type}`}>{item['Content Type']}</div>
                  <div className="cal-title" title={item.Title}>{item.Title}</div>
                  <div style={{fontFamily:'var(--mono)',fontSize:'.72rem',color:'var(--text3)',whiteSpace:'nowrap'}}>{item['Estimated Time (Hours)']}h</div>
                  <div style={{fontFamily:'var(--mono)',fontSize:'.75rem',fontWeight:600,color: item['Priority Score (1-10)'] >= 8 ? 'var(--red)' : 'var(--amber)'}}>{item['Priority Score (1-10)']}/10</div>
                </div>
              )
            })}
          </React.Fragment>
        ))}
      </div>
    </div>
  )
}

// ─── Column Configs ─────────────────────────────
const renderPriority = v => v ? <Badge type={v.toLowerCase()}>{v}</Badge> : '—'
const renderIntent = v => v ? <Badge type={`intent-${v.toLowerCase()}`}>{v}</Badge> : '—'
const renderKD = v => <KDBar value={v} />
const renderVol = v => v?.toLocaleString()
const renderCPC = v => v ? `$${v}` : '—'

const quickWinCols = [
  { key: 'Keyword', label: 'Keyword' },
  { key: 'Current Position', label: 'Position' },
  { key: 'Search Volume', label: 'Volume', render: renderVol },
  { key: 'Keyword Difficulty', label: 'KD', render: renderKD },
  { key: 'CPC ($)', label: 'CPC', render: renderCPC },
  { key: 'Intent', label: 'Intent', render: renderIntent },
  { key: 'Priority', label: 'Priority', render: renderPriority },
]
const quickWinExpand = [
  { key: 'Current URL', label: 'Current URL' },
  { key: 'Action Needed', label: 'Action Needed' },
]

const landingCols = [
  { key: 'Target Keyword', label: 'Target Keyword' },
  { key: 'Search Volume', label: 'Volume', render: renderVol },
  { key: 'Keyword Difficulty', label: 'KD', render: renderKD },
  { key: 'CPC ($)', label: 'CPC', render: renderCPC },
  { key: 'Intent', label: 'Intent', render: renderIntent },
  { key: 'Page Type', label: 'Type' },
  { key: 'Priority', label: 'Priority', render: renderPriority },
  { key: 'Est. Monthly Traffic', label: 'Est. Traffic', render: renderVol },
]
const landingExpand = [
  { key: 'Suggested URL Slug', label: 'URL Slug' },
  { key: 'Page Title Suggestion', label: 'Page Title' },
]

const blogCols = [
  { key: 'Blog Topic / Target Keyword', label: 'Topic / Keyword' },
  { key: 'Search Volume', label: 'Volume', render: renderVol },
  { key: 'Keyword Difficulty', label: 'KD', render: renderKD },
  { key: 'Intent', label: 'Intent', render: renderIntent },
  { key: 'Content Type', label: 'Type' },
  { key: 'Target Word Count', label: 'Words', render: renderVol },
  { key: 'Priority', label: 'Priority', render: renderPriority },
]
const blogExpand = [
  { key: 'Blog Title Suggestion', label: 'Title Suggestion' },
  { key: 'Internal Link Target', label: 'Internal Link' },
]

const faqCols = [
  { key: 'Question Keyword', label: 'Question' },
  { key: 'Search Volume', label: 'Volume', render: renderVol },
  { key: 'Keyword Difficulty', label: 'KD', render: renderKD },
  { key: 'FAQ Page Cluster', label: 'Cluster' },
  { key: 'Priority', label: 'Priority', render: renderPriority },
]
const faqExpand = [
  { key: 'Answer Summary', label: 'Answer Summary' },
]

const compCols = [
  { key: 'Keyword', label: 'Keyword' },
  { key: 'Search Volume', label: 'Volume', render: renderVol },
  { key: 'Keyword Difficulty', label: 'KD', render: renderKD },
  { key: 'Top Competitor Ranking', label: 'Competitor Rank' },
  { key: 'Competitor', label: 'Competitor' },
  { key: 'Your Current Position', label: 'Your Position' },
  { key: 'Priority', label: 'Priority', render: renderPriority },
]
const compExpand = [
  { key: 'Gap Opportunity', label: 'Opportunity' },
  { key: 'Recommended Page Type', label: 'Page Type' },
]

// ─── App ────────────────────────────────────────
const TABS = [
  { id: 'overview', label: 'Dashboard' },
  { id: 'quickwins', label: 'Quick Wins' },
  { id: 'landing', label: 'Landing Pages' },
  { id: 'blog', label: 'Blog Content' },
  { id: 'faq', label: 'FAQ Pages' },
  { id: 'competitor', label: 'Competitor Gap' },
  { id: 'calendar', label: 'Content Calendar' },
]

export default function App() {
  const [tab, setTab] = useState('overview')

  return (
    <div className="app">
      <header className="header">
        <h1><span>A to Z</span> Insurance — SEO Keyword Dashboard</h1>
        <span className="date">Generated March 16, 2026</span>
      </header>

      <nav className="tabs">
        {TABS.map(t => (
          <button key={t.id} className={`tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </nav>

      {tab === 'overview' && <OverviewPanel />}
      {tab === 'quickwins' && <DataPanel sheetKey="Quick Wins" columns={quickWinCols} expandFields={quickWinExpand} />}
      {tab === 'landing' && <DataPanel sheetKey="Landing Pages" columns={landingCols} expandFields={landingExpand} />}
      {tab === 'blog' && <DataPanel sheetKey="Blog Content" columns={blogCols} expandFields={blogExpand} />}
      {tab === 'faq' && <DataPanel sheetKey="FAQ Pages" columns={faqCols} expandFields={faqExpand} />}
      {tab === 'competitor' && <DataPanel sheetKey="Competitor Gap" columns={compCols} expandFields={compExpand} />}
      {tab === 'calendar' && <CalendarPanel />}
    </div>
  )
}
