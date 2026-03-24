'use client';

import { useMemo, useState } from 'react';

type Play = {
  id: number;
  quarter: number;
  down: number;
  distance: number;
  yardLine: number;
  hash: 'left' | 'middle' | 'right';
  direction: 'field' | 'boundary';
  playType: 'run' | 'pass';
  notes: string;
  distanceBucket: 'Short' | 'Medium' | 'Long' | 'Unknown';
};

const initialPlayForm = {
  quarter: '1',
  down: '1',
  distance: '10',
  yardLine: '50',
  hash: 'middle',
  direction: 'field',
  playType: 'run',
  notes: ''
};

function distanceBucket(distance: number): Play['distanceBucket'] {
  if (Number.isNaN(distance)) return 'Unknown';
  if (distance <= 2) return 'Short';
  if (distance <= 6) return 'Medium';
  return 'Long';
}

function percent(part: number, total: number) {
  if (!total) return '0%';
  return `${Math.round((part / total) * 100)}%`;
}

function cardStyle(): React.CSSProperties {
  return {
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: 16,
    padding: 20,
    boxShadow: '0 1px 2px rgba(0,0,0,0.04)'
  };
}

export default function Page() {
  const [videos, setVideos] = useState<{ id: string; name: string; sizeMb: string; type: string }[]>([]);
  const [playForm, setPlayForm] = useState(initialPlayForm);
  const [tab, setTab] = useState<'tagger' | 'report' | 'backend' | 'roadmap'>('tagger');
  const [plays, setPlays] = useState<Play[]>([
    { id: 1, quarter: 1, down: 1, distance: 10, yardLine: 35, hash: 'right', direction: 'field', playType: 'run', notes: 'Inside zone', distanceBucket: 'Long' },
    { id: 2, quarter: 1, down: 2, distance: 6, yardLine: 39, hash: 'right', direction: 'boundary', playType: 'pass', notes: 'Quick out', distanceBucket: 'Medium' },
    { id: 3, quarter: 1, down: 3, distance: 2, yardLine: 43, hash: 'left', direction: 'field', playType: 'run', notes: 'QB sneak', distanceBucket: 'Short' },
    { id: 4, quarter: 2, down: 1, distance: 10, yardLine: 50, hash: 'middle', direction: 'field', playType: 'run', notes: 'Jet sweep', distanceBucket: 'Long' },
    { id: 5, quarter: 2, down: 3, distance: 8, yardLine: 32, hash: 'left', direction: 'boundary', playType: 'pass', notes: 'Flood concept', distanceBucket: 'Long' }
  ]);

  const enrichedPlays = useMemo(() => plays.map((p) => ({ ...p, distanceBucket: distanceBucket(p.distance) })), [plays]);
  const total = enrichedPlays.length;
  const runs = enrichedPlays.filter((p) => p.playType === 'run').length;
  const passes = enrichedPlays.filter((p) => p.playType === 'pass').length;
  const field = enrichedPlays.filter((p) => p.direction === 'field').length;
  const boundary = enrichedPlays.filter((p) => p.direction === 'boundary').length;

  const rows = useMemo(() => {
    const situations = [
      { label: '1st Down', filter: (p: Play) => p.down === 1 },
      { label: '2nd Down', filter: (p: Play) => p.down === 2 },
      { label: '3rd Down', filter: (p: Play) => p.down === 3 },
      { label: '4th Down', filter: (p: Play) => p.down === 4 },
      { label: 'Short Yardage', filter: (p: Play) => p.distanceBucket === 'Short' },
      { label: 'Medium Distance', filter: (p: Play) => p.distanceBucket === 'Medium' },
      { label: 'Long Yardage', filter: (p: Play) => p.distanceBucket === 'Long' }
    ];
    return situations.map((s) => {
      const subset = enrichedPlays.filter(s.filter);
      const totalSubset = subset.length;
      return {
        situation: s.label,
        total: totalSubset,
        runPct: percent(subset.filter((p) => p.playType === 'run').length, totalSubset),
        passPct: percent(subset.filter((p) => p.playType === 'pass').length, totalSubset),
        fieldPct: percent(subset.filter((p) => p.direction === 'field').length, totalSubset),
        boundaryPct: percent(subset.filter((p) => p.direction === 'boundary').length, totalSubset)
      };
    });
  }, [enrichedPlays]);

  const summary = useMemo(() => {
    if (!enrichedPlays.length) return 'Upload film and tag plays to generate a tendency summary.';
    const firstDown = enrichedPlays.filter((p) => p.down === 1);
    const thirdDown = enrichedPlays.filter((p) => p.down === 3);
    const fdRuns = firstDown.filter((p) => p.playType === 'run').length;
    const fdPass = firstDown.filter((p) => p.playType === 'pass').length;
    const tdRuns = thirdDown.filter((p) => p.playType === 'run').length;
    const tdPass = thirdDown.filter((p) => p.playType === 'pass').length;
    const fieldRuns = enrichedPlays.filter((p) => p.playType === 'run' && p.direction === 'field').length;
    const boundaryRuns = enrichedPlays.filter((p) => p.playType === 'run' && p.direction === 'boundary').length;
    const fieldPass = enrichedPlays.filter((p) => p.playType === 'pass' && p.direction === 'field').length;
    const boundaryPass = enrichedPlays.filter((p) => p.playType === 'pass' && p.direction === 'boundary').length;

    return [
      `You have ${total} tagged plays in this report.`,
      `Overall run/pass split: ${percent(runs, total)} run and ${percent(passes, total)} pass.`,
      `Overall direction split: ${percent(field, total)} field and ${percent(boundary, total)} boundary.`,
      firstDown.length ? `On 1st down they ${fdRuns >= fdPass ? 'run' : 'pass'} ${percent(Math.max(fdRuns, fdPass), firstDown.length)} of the time.` : '',
      thirdDown.length ? `On 3rd down they ${tdRuns >= tdPass ? 'run' : 'pass'} ${percent(Math.max(tdRuns, tdPass), thirdDown.length)} of the time.` : '',
      runs ? `On runs, they favor the ${fieldRuns >= boundaryRuns ? 'field' : 'boundary'} side ${percent(Math.max(fieldRuns, boundaryRuns), runs)} of the time.` : '',
      passes ? `On passes, they favor the ${fieldPass >= boundaryPass ? 'field' : 'boundary'} side ${percent(Math.max(fieldPass, boundaryPass), passes)} of the time.` : ''
    ].filter(Boolean).join(' ');
  }, [enrichedPlays, total, runs, passes, field, boundary]);

  function onVideoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    const mapped = files.map((file, idx) => ({
      id: `${file.name}-${idx}-${Date.now()}`,
      name: file.name,
      sizeMb: (file.size / 1024 / 1024).toFixed(1),
      type: file.type || 'video/mp4'
    }));
    setVideos((prev) => [...mapped, ...prev]);
  }

  function addPlay() {
    const newPlay: Play = {
      id: Date.now(),
      quarter: Number(playForm.quarter),
      down: Number(playForm.down),
      distance: Number(playForm.distance),
      yardLine: Number(playForm.yardLine),
      hash: playForm.hash as Play['hash'],
      direction: playForm.direction as Play['direction'],
      playType: playForm.playType as Play['playType'],
      notes: playForm.notes,
      distanceBucket: distanceBucket(Number(playForm.distance))
    };
    setPlays((prev) => [newPlay, ...prev]);
    setPlayForm(initialPlayForm);
  }

  return (
    <main style={{ padding: 24 }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 24 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 34 }}>Football Film Tendency App</h1>
            <p style={{ color: '#475569', maxWidth: 900 }}>
              Upload opponent film, tag each play, and generate tendency reports for down-and-distance, run/pass behavior, and field vs boundary direction.
            </p>
          </div>
          <div style={{ alignSelf: 'flex-start', background: '#0f172a', color: '#fff', padding: '10px 14px', borderRadius: 999 }}>Deploy-ready MVP</div>
        </div>

        <div style={{ ...cardStyle(), marginBottom: 24, borderColor: '#cbd5e1' }}>
          <strong>AI status:</strong> This version includes the full workflow, tagging engine, analytics dashboard, and backend blueprint. Auto-detecting down, distance, run/pass, and field/boundary from raw film would connect through a FastAPI backend.
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24, marginBottom: 24 }}>
          <div style={cardStyle()}>
            <h2 style={{ marginTop: 0 }}>Upload Film</h2>
            <label style={{ display: 'block', border: '2px dashed #cbd5e1', borderRadius: 16, padding: 28, textAlign: 'center', cursor: 'pointer', background: '#fff' }}>
              <div style={{ fontWeight: 700, marginBottom: 6 }}>Click to upload football film</div>
              <div style={{ color: '#64748b', marginBottom: 10 }}>Accepts MP4, MOV, and other common formats</div>
              <input type="file" accept="video/*" multiple style={{ display: 'none' }} onChange={onVideoUpload} />
            </label>
            <div style={{ marginTop: 16, display: 'grid', gap: 12 }}>
              {videos.length === 0 ? (
                <div style={{ background: '#f1f5f9', borderRadius: 12, padding: 14, color: '#475569' }}>No videos uploaded yet.</div>
              ) : videos.map((video) => (
                <div key={video.id} style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 14 }}>
                  <div style={{ fontWeight: 700 }}>{video.name}</div>
                  <div style={{ color: '#64748b', fontSize: 14 }}>{video.type} • {video.sizeMb} MB</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gap: 24 }}>
            <div style={cardStyle()}>
              <h3 style={{ marginTop: 0 }}>Quick totals</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {[['Plays', String(total)], ['Run %', percent(runs, total)], ['Pass %', percent(passes, total)], ['Field %', percent(field, total)], ['Boundary %', percent(boundary, total)]].map(([label, value]) => (
                  <div key={label} style={{ background: '#f1f5f9', borderRadius: 12, padding: 12 }}>
                    <div style={{ color: '#64748b', fontSize: 12 }}>{label}</div>
                    <div style={{ fontWeight: 700, fontSize: 24 }}>{value}</div>
                  </div>
                ))}
              </div>
            </div>
            <div style={cardStyle()}>
              <h3 style={{ marginTop: 0 }}>Summary</h3>
              <p style={{ lineHeight: 1.7, color: '#334155' }}>{summary}</p>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 18 }}>
          {[
            ['tagger', 'Play Tagger'],
            ['report', 'Tendency Report'],
            ['backend', 'Backend Blueprint'],
            ['roadmap', 'Automation Roadmap']
          ].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key as any)} style={{ padding: '10px 14px', borderRadius: 999, border: '1px solid #cbd5e1', background: tab === key ? '#0f172a' : '#fff', color: tab === key ? '#fff' : '#0f172a', cursor: 'pointer' }}>
              {label}
            </button>
          ))}
        </div>

        {tab === 'tagger' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 24 }}>
            <div style={cardStyle()}>
              <h2 style={{ marginTop: 0 }}>Add Play</h2>
              <p style={{ color: '#64748b' }}>Tag a play manually now, then replace this with backend AI extraction later.</p>
              <div style={{ display: 'grid', gap: 12 }}>
                <label>Quarter<input value={playForm.quarter} onChange={(e) => setPlayForm({ ...playForm, quarter: e.target.value })} style={inputStyle} /></label>
                <label>Down<select value={playForm.down} onChange={(e) => setPlayForm({ ...playForm, down: e.target.value })} style={inputStyle}><option>1</option><option>2</option><option>3</option><option>4</option></select></label>
                <label>Distance<input type="number" value={playForm.distance} onChange={(e) => setPlayForm({ ...playForm, distance: e.target.value })} style={inputStyle} /></label>
                <label>Yard line<input type="number" value={playForm.yardLine} onChange={(e) => setPlayForm({ ...playForm, yardLine: e.target.value })} style={inputStyle} /></label>
                <label>Hash<select value={playForm.hash} onChange={(e) => setPlayForm({ ...playForm, hash: e.target.value })} style={inputStyle}><option value="left">Left</option><option value="middle">Middle</option><option value="right">Right</option></select></label>
                <label>Play type<select value={playForm.playType} onChange={(e) => setPlayForm({ ...playForm, playType: e.target.value })} style={inputStyle}><option value="run">Run</option><option value="pass">Pass</option></select></label>
                <label>Direction<select value={playForm.direction} onChange={(e) => setPlayForm({ ...playForm, direction: e.target.value })} style={inputStyle}><option value="field">Field</option><option value="boundary">Boundary</option></select></label>
                <label>Notes<textarea value={playForm.notes} onChange={(e) => setPlayForm({ ...playForm, notes: e.target.value })} style={{ ...inputStyle, minHeight: 90 }} placeholder="formation, motion, concept, personnel..." /></label>
                <button onClick={addPlay} style={buttonStyle}>Add tagged play</button>
              </div>
            </div>
            <div style={cardStyle()}>
              <h2 style={{ marginTop: 0 }}>Tagged Plays</h2>
              <div style={{ display: 'grid', gap: 12 }}>
                {enrichedPlays.map((play) => (
                  <div key={play.id} style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 14 }}>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                      {[`Q${play.quarter}`, `Down ${play.down}`, `${play.distance} to go`, play.playType, play.direction, play.distanceBucket].map((tag) => (
                        <span key={tag} style={{ background: '#f1f5f9', borderRadius: 999, padding: '4px 10px', fontSize: 13 }}>{tag}</span>
                      ))}
                    </div>
                    <div style={{ color: '#475569' }}>Yard line: {play.yardLine} • Hash: {play.hash} • {play.notes || 'No notes'}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'report' && (
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
            <div style={cardStyle()}>
              <h2 style={{ marginTop: 0 }}>Situation Tendencies</h2>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      {['Situation', 'Plays', 'Run %', 'Pass %', 'Field %', 'Boundary %'].map((head) => (
                        <th key={head} style={{ textAlign: 'left', borderBottom: '1px solid #e2e8f0', padding: '10px 8px', color: '#64748b' }}>{head}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.situation}>
                        <td style={cellStyle}>{row.situation}</td>
                        <td style={cellStyle}>{row.total}</td>
                        <td style={cellStyle}>{row.runPct}</td>
                        <td style={cellStyle}>{row.passPct}</td>
                        <td style={cellStyle}>{row.fieldPct}</td>
                        <td style={cellStyle}>{row.boundaryPct}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div style={cardStyle()}>
              <h2 style={{ marginTop: 0 }}>Coach Report</h2>
              <div style={{ background: '#f1f5f9', padding: 14, borderRadius: 12, lineHeight: 1.7, color: '#334155' }}>{summary}</div>
              <button style={{ ...buttonStyle, width: '100%', marginTop: 14 }}>Export scouting report</button>
            </div>
          </div>
        )}

        {tab === 'backend' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24 }}>
            {[
              ['Frontend routes', ['/dashboard', '/games/[gameId]', '/reports/[reportId]', '/upload']],
              ['FastAPI endpoints', ['POST /api/upload', 'POST /api/process/:gameId', 'GET /api/games/:gameId/plays', 'POST /api/plays', 'PATCH /api/plays/:playId', 'GET /api/reports/:gameId/tendencies']],
              ['Processing pipeline', ['Upload film to cloud storage', 'Extract frames around scoreboard and line of scrimmage', 'OCR down and distance from scoreboard', 'Classify run or pass', 'Determine field or boundary using hash and play direction', 'Save play tags for coach review', 'Generate tendency report']],
              ['Database tables', ['teams', 'games', 'drives', 'plays', 'reports']]
            ].map(([title, items]) => (
              <div key={String(title)} style={cardStyle()}>
                <h3 style={{ marginTop: 0 }}>{title}</h3>
                <div style={{ display: 'grid', gap: 8 }}>
                  {(items as string[]).map((item) => <div key={item} style={{ background: '#f8fafc', padding: 10, borderRadius: 10 }}>{item}</div>)}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'roadmap' && (
          <div style={{ ...cardStyle(), display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 18 }}>
            {[
              ['1. Video ingest', 'Upload film to cloud storage and send it to a backend job queue for processing.'],
              ['2. Scoreboard extraction', 'Use OCR/computer vision to detect down, distance, quarter, and yard line from the broadcast overlay.'],
              ['3. Play classification', 'Use a football model to classify run vs pass and estimate whether the play attacked field or boundary.'],
              ['4. Review workflow', 'Let coaches correct bad labels so the model improves and reports stay accurate.']
            ].map(([title, text]) => (
              <div key={String(title)} style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 14 }}>
                <div style={{ fontWeight: 700, marginBottom: 8 }}>{title}</div>
                <div style={{ color: '#475569', lineHeight: 1.6 }}>{text}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  marginTop: 6,
  padding: '10px 12px',
  borderRadius: 10,
  border: '1px solid #cbd5e1',
  boxSizing: 'border-box'
};

const buttonStyle: React.CSSProperties = {
  background: '#0f172a',
  color: '#fff',
  border: 0,
  borderRadius: 12,
  padding: '12px 14px',
  cursor: 'pointer'
};

const cellStyle: React.CSSProperties = {
  borderBottom: '1px solid #e2e8f0',
  padding: '10px 8px'
};
