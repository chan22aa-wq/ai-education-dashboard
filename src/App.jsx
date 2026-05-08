import React, { useEffect, useMemo, useState } from 'react';
import defaultData from '../data/dashboard_data.json';

function isCompleted(s) {
  return [s.people, s.satisfaction, s.questions, s.complaints, s.aiImprove].some((v) => v !== null && v !== undefined && v !== '');
}

function progressPercent(current, target) {
  if (!target) return 0;
  return Math.min(100, Math.round((Number(current) / Number(target)) * 100));
}

function Badge({ children, tone = 'default' }) {
  const toneClass = {
    default: 'bg-slate-900 text-white',
    outline: 'border border-slate-300 bg-white text-slate-700',
    soft: 'bg-slate-100 text-slate-700',
    warning: 'bg-amber-100 text-amber-800',
  }[tone] || 'bg-slate-900 text-white';
  return <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${toneClass}`}>{children}</span>;
}

function Card({ children, className = '' }) {
  return <div className={`rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>{children}</div>;
}

function StatCard({ title, value, sub, icon, onClick, active }) {
  const content = (
    <Card className={`${active ? 'ring-2 ring-slate-900' : ''} h-full transition hover:shadow-md`}>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-slate-500">{title}</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
            <p className="mt-1 text-xs text-slate-500">{sub}</p>
          </div>
          <div className="text-2xl">{icon}</div>
        </div>
      </div>
    </Card>
  );

  if (!onClick) return content;
  return <button type="button" onClick={onClick} className="h-full w-full text-left">{content}</button>;
}

function KpiRow({ item }) {
  const progress = progressPercent(item.current, item.target);
  return (
    <div className="grid grid-cols-12 items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
      <div className="col-span-12 flex items-center gap-2 font-medium text-slate-800 md:col-span-5">
        <span>{item.icon || '📈'}</span>{item.name}
      </div>
      <div className="col-span-4 text-sm text-slate-600 md:col-span-2 md:text-right">{item.current}{item.unit}</div>
      <div className="col-span-4 text-sm text-slate-400 md:col-span-2 md:text-right">목표 {item.target}{item.unit}</div>
      <div className="col-span-4 md:col-span-3">
        <div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-slate-900" style={{ width: `${progress}%` }} /></div>
        <div className="mt-1 text-right text-xs text-slate-500">{progress}%</div>
      </div>
    </div>
  );
}

function TabButton({ active, onClick, children }) {
  return (
    <button type="button" onClick={onClick} className={`rounded-xl px-4 py-3 text-sm font-bold transition ${active ? 'bg-slate-900 text-white shadow' : 'bg-white text-slate-500 hover:bg-slate-100'}`}>
      {children}
    </button>
  );
}

function SimpleBarChart({ data }) {
  const maxValue = Math.max(...data.map((d) => d.people), 1);
  return (
    <div className="space-y-3">
      {data.map((d) => (
        <div key={d.region} className="grid grid-cols-12 items-center gap-3">
          <div className="col-span-2 text-sm font-bold text-slate-600">{d.region}</div>
          <div className="col-span-8 h-4 rounded-full bg-slate-100">
            <div className="h-4 rounded-full bg-slate-900" style={{ width: `${(d.people / maxValue) * 100}%` }} />
          </div>
          <div className="col-span-2 text-right text-sm text-slate-600">{d.people}명</div>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [data, setData] = useState(defaultData);
  const [tab, setTab] = useState('kpi');
  const [issueType, setIssueType] = useState(null);
  const [month, setMonth] = useState('전체');
  const [selectedRegion, setSelectedRegion] = useState('전체');
  const [selectedVenue, setSelectedVenue] = useState('서울');

  useEffect(() => {
    fetch('/data/dashboard_data.json', { cache: 'no-cache' })
      .then((res) => (res.ok ? res.json() : defaultData))
      .then(setData)
      .catch(() => setData(defaultData));
  }, []);

  const sessions = data.sessions || [];
  const issueDetails = data.issueDetails || [];
  const manualKpis = data.manualKpis || [];
  const venues = data.venues || [];

  const completed = useMemo(() => sessions.filter(isCompleted), [sessions]);
  const months = useMemo(() => ['전체', ...Array.from(new Set(sessions.map((s) => s.month).filter(Boolean)))], [sessions]);
  const regions = useMemo(() => ['전체', ...Array.from(new Set(sessions.map((s) => s.region).filter(Boolean)))], [sessions]);

  const totalPeople = completed.reduce((a, s) => a + (Number(s.people) || 0), 0);
  const avgSat = completed.length ? completed.reduce((a, s) => a + (Number(s.satisfaction) || 0), 0) / completed.length : 0;
  const totalQ = completed.reduce((a, s) => a + (Number(s.questions) || 0), 0);
  const totalC = completed.reduce((a, s) => a + (Number(s.complaints) || 0), 0);
  const avgAi = completed.length ? completed.reduce((a, s) => a + (Number(s.aiImprove) || 0), 0) / completed.length : 0;

  const autoKpis = [
    { name: '교육 인원', target: 2100, current: totalPeople, unit: '명', icon: '👥' },
    { name: '교육 만족도', target: 4.5, current: Number(avgSat.toFixed(2)), unit: '점', icon: '⭐' },
    { name: 'AI활용도 개선율', target: 40, current: Number(avgAi.toFixed(1)), unit: '%', icon: '📈' },
    { name: '총 진행회차', target: 70, current: completed.length, unit: '회', icon: '📅' },
  ];

  const issueRows = issueType ? issueDetails.filter((i) => i.type === issueType).map((i) => ({ ...i, session: sessions.find((s) => s.id === i.sessionId) })) : [];
  const calendarSessions = sessions.filter((s) => (month === '전체' || s.month === month) && (selectedRegion === '전체' || s.region === selectedRegion));

  const mapStats = useMemo(() => venues.map((v) => {
    const rows = completed.filter((s) => s.region === v.region);
    const people = rows.reduce((a, s) => a + (Number(s.people) || 0), 0);
    const q = rows.reduce((a, s) => a + (Number(s.questions) || 0), 0);
    const c = rows.reduce((a, s) => a + (Number(s.complaints) || 0), 0);
    const sat = rows.length ? rows.reduce((a, s) => a + (Number(s.satisfaction) || 0), 0) / rows.length : 0;
    const ai = rows.length ? rows.reduce((a, s) => a + (Number(s.aiImprove) || 0), 0) / rows.length : 0;
    return { ...v, count: rows.length, people, q, c, sat, ai };
  }), [completed, venues]);

  const selectedMap = mapStats.find((v) => v.region === selectedVenue) || mapStats[0] || { venue: '-', region: '-', count: 0, people: 0, sat: 0, ai: 0, q: 0, c: 0 };
  const chartData = mapStats.map((m) => ({ region: m.region, people: m.people }));

  return (
    <div className="min-h-screen bg-slate-50 p-6 text-slate-900">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">AI 상생협업 교육 운영 대시보드</h1>
            <p className="mt-1 text-slate-500">Cloudflare Pages 배포용 · data/dashboard_data.json 수정 시 반영</p>
          </div>
          <Badge>운영 대시보드</Badge>
        </div>

        <div className="grid grid-cols-1 gap-2 rounded-2xl bg-white p-2 shadow-sm md:grid-cols-3">
          <TabButton active={tab === 'kpi'} onClick={() => setTab('kpi')}>1. KPI 달성 관리</TabButton>
          <TabButton active={tab === 'schedule'} onClick={() => setTab('schedule')}>2. 일정표</TabButton>
          <TabButton active={tab === 'map'} onClick={() => setTab('map')}>3. 지역별 운영 현황</TabButton>
        </div>

        {tab === 'kpi' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <StatCard title="교육 인원" value={`${totalPeople}명`} sub="목표 2,100명" icon="👥" />
              <StatCard title="평균 만족도" value={`${avgSat.toFixed(2)}점`} sub="목표 4.5점 이상" icon="⭐" />
              <StatCard title="질의응답" value={`${totalQ}건`} sub="클릭 시 상세내용 표시" icon="💬" onClick={() => setIssueType(issueType === '질의응답' ? null : '질의응답')} active={issueType === '질의응답'} />
              <StatCard title="불만사항" value={`${totalC}건`} sub="클릭 시 상세내용 표시" icon="⚠️" onClick={() => setIssueType(issueType === '불만사항' ? null : '불만사항')} active={issueType === '불만사항'} />
            </div>

            {issueType && (
              <Card>
                <div className="p-5">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-bold">{issueType} 상세내역</h3>
                      <p className="text-sm text-slate-500">건수 카드 클릭 시 하단에 세부 내역이 펼쳐지는 구조입니다.</p>
                    </div>
                    <button type="button" onClick={() => setIssueType(null)} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50">닫기</button>
                  </div>
                  <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                    <table className="w-full min-w-[760px] text-sm">
                      <thead className="bg-slate-100 text-slate-600">
                        <tr><th className="p-3 text-left">회차</th><th className="p-3 text-left">지역/교육장</th><th className="p-3 text-left">내용</th><th className="p-3 text-left">조치상태</th><th className="p-3 text-left">비고</th></tr>
                      </thead>
                      <tbody>
                        {issueRows.map((row) => (
                          <tr key={row.id} className="border-t border-slate-200">
                            <td className="p-3">{row.session?.round || '-'}회차</td>
                            <td className="p-3">{row.session?.region || '-'} · {row.session?.venue || '-'}</td>
                            <td className="p-3">{row.content}</td>
                            <td className="p-3"><Badge tone={row.status === '조치중' ? 'warning' : 'soft'}>{row.status}</Badge></td>
                            <td className="p-3 text-slate-500">{row.memo}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </Card>
            )}

            <Card><div className="p-5"><h3 className="mb-4 text-xl font-bold">전체 KPI 달성률</h3><div className="space-y-3">{[...autoKpis, ...manualKpis].map((item) => <KpiRow key={item.name} item={item} />)}</div></div></Card>
          </div>
        )}

        {tab === 'schedule' && (
          <div className="space-y-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div><h2 className="text-2xl font-bold">일정표 기준 교육 진행현황</h2><p className="text-slate-500">실적값이 입력된 회차는 자동으로 진행완료 색상이 표시됩니다.</p></div>
              <div className="flex gap-2">
                <select value={month} onChange={(e) => setMonth(e.target.value)} className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold">{months.map((m) => <option key={m} value={m}>{m}</option>)}</select>
                <select value={selectedRegion} onChange={(e) => setSelectedRegion(e.target.value)} className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold">{regions.map((r) => <option key={r} value={r}>{r}</option>)}</select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {calendarSessions.map((s) => {
                const done = isCompleted(s);
                const hasComplaint = (Number(s.complaints) || 0) > 0;
                return (
                  <Card key={s.id} className={`${done ? 'border-slate-900 bg-slate-900 text-white' : 'bg-white'} ${hasComplaint ? 'ring-2 ring-amber-400' : ''}`}>
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div><p className={done ? 'text-slate-300' : 'text-slate-500'}>{s.date}</p><h3 className="mt-1 text-xl font-bold">{s.round}회차 · {s.region}</h3><p className={done ? 'text-slate-300' : 'text-slate-500'}>{s.venue} / {s.course}</p></div>
                        <Badge tone={done ? 'soft' : 'outline'}>{done ? '진행완료' : '예정'}</Badge>
                      </div>
                      <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                        <div>참석인원 <b>{done ? `${s.people}명` : '-'}</b></div><div>만족도 <b>{done ? `${s.satisfaction}점` : '-'}</b></div><div>질의응답 <b>{done ? `${s.questions}건` : '-'}</b></div><div>불만사항 <b>{done ? `${s.complaints}건` : '-'}</b></div><div className="col-span-2">AI활용도 개선율 <b>{done ? `${s.aiImprove}%` : '-'}</b></div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'map' && (
          <div className="space-y-5">
            <div><h2 className="text-2xl font-bold">고정 남한 지도 기반 운영현황</h2><p className="text-slate-500">교육장별 누적 실적을 지도 클릭 방식으로 확인하는 화면입니다.</p></div>
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <Card><div className="p-5"><div className="relative mx-auto h-[620px] max-w-[460px] overflow-hidden rounded-[2rem] border border-slate-200 bg-[#eef4ff] shadow-inner">
                  <img src="/south-korea-map.svg" alt="대한민국 지도" className="absolute inset-0 h-full w-full object-contain opacity-95" />
                  {mapStats.map((v) => (
                    <button type="button" key={v.region} onClick={() => setSelectedVenue(v.region)} className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 px-3 py-2 text-xs font-bold shadow-lg transition hover:scale-105 ${selectedVenue === v.region ? 'border-slate-900 bg-slate-900 text-white' : 'border-white bg-red-500 text-white'}`} style={{ left: `${v.x}%`, top: `${v.y}%` }}>📍 {v.region}</button>
                  ))}
                </div></div></Card>
              <div className="space-y-5">
                <Card><div className="p-5"><h3 className="text-2xl font-bold">{selectedMap.venue}</h3><p className="text-slate-500">{selectedMap.region} 지역 누적 운영현황</p><div className="mt-5 grid grid-cols-2 gap-3"><StatCard title="누적 교육 횟수" value={`${selectedMap.count}회`} sub="진행완료 기준" /><StatCard title="누적 교육 인원" value={`${selectedMap.people}명`} sub="참가인원 합계" /><StatCard title="평균 만족도" value={`${selectedMap.sat.toFixed(2)}점`} sub="전체 회차 평균" /><StatCard title="AI 개선율" value={`${selectedMap.ai.toFixed(1)}%`} sub="평균 개선율" /><StatCard title="질의응답" value={`${selectedMap.q}건`} sub="누적 건수" /><StatCard title="불만사항" value={`${selectedMap.c}건`} sub="누적 건수" /></div></div></Card>
                <Card><div className="p-5"><h3 className="mb-4 text-lg font-bold">지역별 누적 교육인원 비교</h3><SimpleBarChart data={chartData} /></div></Card>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
