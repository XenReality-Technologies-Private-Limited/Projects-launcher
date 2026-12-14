function findRow(rows, key, t) {
  if (!rows.length) return null;
  let lo = 0, hi = rows.length - 1, result = null;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (rows[mid][key] <= t) { result = rows[mid]; lo = mid + 1; }
    else hi = mid - 1;
  }
  return result;
}

function fmtDuration(seconds) {
  const s = Number(seconds) || 0;
  if (s >= 60) {
    const m = Math.floor(s / 60);
    const rem = Math.round(s - m * 60);
    return `${m}m ${rem}s`;
  }
  return `${Math.round(s)}s`;
}

const PEOPLE_ICON = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`;
const CLOCK_ICON  = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>`;
const PACKET_ICON = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>`;

// Cycled per tracked person so an extra person (beyond Person 0 / Person 3)
// still gets a distinct, consistent color in both the count tile and its
// share bar.
const PALETTE = ['green', 'indigo', 'amber', 'pink'];

export function renderDashboard(appEl, { videoUrl }, { dwellTime, packetEvents, packetsOpened, peopleCount }) {
  // Rendered in the order people actually show up in the footage, not by
  // person_id — this feeds a list that's built up live as playback reaches
  // each person's entry time, not a table of outcomes known in advance.
  const dwellByEntry = dwellTime.slice().sort((a, b) => a.entrySeconds - b.entrySeconds);

  // Person ids this clip tracks packet-opening for, e.g. [3, 0] — driven by
  // packets_opened itself rather than hardcoded, so an extra person row
  // just works.
  const trackedPersons = packetsOpened.map((p) => p.personId);
  const eventsByPerson = new Map(trackedPersons.map((id) => [id, packetEvents.filter((e) => e.personId === id)]));

  // packets_opened comes back ordered by person_id ascending (0 then 3), but
  // Person 3 is shown on the left — reversed here rather than in the query,
  // so db.js still reflects what's actually in the table.
  const packetsForDisplay = packetsOpened.slice().reverse();

  appEl.innerHTML = `
    <header class="dash-header">
      <div class="header-xr-block">
        <div class="header-logo-pill"><img src="https://d108xxen99ni2a.cloudfront.net/XenRealitylogo.webp" alt="XenReality" /></div><div class="header-vdivider"></div>
      </div>
      <div class="header-title">XenTrack Demo Dashboard</div>
      <div class="header-right">
        <div class="header-datetime">
          <span class="header-date" id="hdr-date"></span>
          <span class="header-time" id="hdr-time"></span>
        </div>
        <div class="header-live-pill"><span class="live-dot"></span>Live</div>
        <img class="header-customer-logo" src="https://d2uimaqek2eby3.cloudfront.net/Wastelink/Wastelink_Logo.png" alt="Wastelink" onerror="this.style.display='none'" />
        <button class="header-signout" title="Sign out" onclick="(function(){try{localStorage.removeItem('pocketbase_auth');}catch(e){}window.location.reload();})()"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg></button>
      </div>
    </header>

    <div class="content">
      <section class="wl-main">
        <div class="video-card">
          <div class="video-header">
            <div class="video-title">Camera 01 - Conveyor Belt</div>
            <div class="video-sub">Recorded footage &middot; Person detection and tracking</div>
          </div>
          <div class="video-body">
            <video id="wl-video" src="${videoUrl}" controls muted playsinline autoplay class="panel-video"></video>
          </div>
        </div>

        <div class="wl-sidebar">
          <div class="wl-stats">
            <div class="wl-stat">
              <span class="wl-stat-icon wl-stat-icon--people">${PEOPLE_ICON}</span>
              <div class="wl-stat-value" id="people-count">&mdash;</div>
              <div class="wl-stat-label">People detected</div>
            </div>
            <div class="wl-stat">
              <span class="wl-stat-icon wl-stat-icon--clock">${CLOCK_ICON}</span>
              <div class="wl-stat-value" id="avg-dwell">&mdash;</div>
              <div class="wl-stat-label">Average dwell time</div>
            </div>
            <div class="wl-stat">
              <span class="wl-stat-icon wl-stat-icon--packet">${PACKET_ICON}</span>
              <div class="wl-stat-value" id="total-packets">0</div>
              <div class="wl-stat-label">Packets opened</div>
            </div>
          </div>

          <div class="data-card dwell-card">
            <div class="data-card-head"><span class="data-card-title">Individual Dwell Time</span></div>
            <div class="dwell-col-head"><span>Person</span><span>Duration</span></div>
            <ul class="dwell-list" id="dwell-list">
              <li class="activity-empty">Waiting for people to appear&hellip;</li>
            </ul>
          </div>

          <div class="data-card packet-card">
            <div class="data-card-head"><span class="data-card-title">Packets Opened</span></div>
            <div class="packet-persons">
              ${packetsForDisplay.map((p, i) => `
                <div class="packet-person">
                  <div class="packet-person-label">Person ${p.personId}</div>
                  <div class="packet-person-count packet-person-count--${PALETTE[i % PALETTE.length]}"><span id="packet-count-${p.personId}">0</span></div>
                  <div class="packet-person-sub">Packets opened</div>
                  <div class="packet-person-rate">${p.packetsPerMinute.toFixed(1)}/min</div>
                </div>`).join('')}
            </div>
            <div class="packet-shares">
              ${packetsForDisplay.map((p, i) => `
                <div class="packet-share-row">
                  <div class="packet-share-label"><span>Person ${p.personId}</span><span id="packet-share-pct-${p.personId}">0%</span></div>
                  <div class="packet-share-track"><div class="packet-share-fill packet-share-fill--${PALETTE[i % PALETTE.length]}" id="packet-share-fill-${p.personId}" style="width:0%"></div></div>
                </div>`).join('')}
            </div>
          </div>
        </div>
      </section>
    </div>`;

  // Clock
  const hdrDate = appEl.querySelector('#hdr-date');
  const hdrTime = appEl.querySelector('#hdr-time');
  function tickClock() {
    const now = new Date();
    const tz  = { timeZone: 'Asia/Kolkata' };
    if (hdrDate) hdrDate.textContent = now.toLocaleDateString('en-GB', { ...tz, day: '2-digit', month: 'short', year: 'numeric' });
    if (hdrTime) hdrTime.textContent = now.toLocaleTimeString('en-GB', { ...tz, hour: '2-digit', minute: '2-digit' });
  }
  tickClock();
  setInterval(tickClock, 1000);

  const video          = appEl.querySelector('#wl-video');
  const peopleCountEl  = appEl.querySelector('#people-count');
  const dwellListEl    = appEl.querySelector('#dwell-list');
  const avgDwellEl     = appEl.querySelector('#avg-dwell');
  const totalPacketsEl = appEl.querySelector('#total-packets');

  function updatePeopleCount(t) {
    const row = findRow(peopleCount, 'timeSeconds', t);
    peopleCountEl.textContent = row ? row.personCount : '—';
  }

  // A person isn't shown until playback actually reaches when they entered,
  // and their final dwell duration isn't shown until playback reaches when
  // they actually left — otherwise the dashboard would be displaying
  // outcomes nobody could know yet at that point in the footage. While
  // someone's still there, their row keeps ticking up live instead. The
  // average is likewise only ever taken over people who have actually left
  // so far, so it builds up over the clip and only reaches the true final
  // figure once everyone has.
  function updateDwellFeed(t) {
    const visible = dwellByEntry.filter((r) => r.entrySeconds <= t);
    if (!visible.length) {
      dwellListEl.innerHTML = '<li class="activity-empty">Waiting for people to appear&hellip;</li>';
      avgDwellEl.textContent = '—';
      return;
    }

    const completed = visible.filter((r) => t >= r.exitSeconds);
    avgDwellEl.textContent = completed.length
      ? fmtDuration(completed.reduce((sum, r) => sum + r.dwellSeconds, 0) / completed.length)
      : '—';

    dwellListEl.innerHTML = visible.map((r) => {
      const done = t >= r.exitSeconds;
      return `
        <li class="dwell-item" data-seek="${r.entrySeconds}">
          <span class="dwell-person">Person ${r.personId}</span>
          <span class="dwell-duration${done ? '' : ' dwell-duration--live'}">${fmtDuration(done ? r.dwellSeconds : t - r.entrySeconds)}</span>
        </li>`;
    }).join('');
  }

  function updatePacketCounts(t) {
    let total = 0;
    const counts = new Map();
    for (const [personId, events] of eventsByPerson) {
      const count = events.filter((e) => e.eventSeconds <= t).length;
      counts.set(personId, count);
      total += count;
    }
    for (const [personId, count] of counts) {
      const countEl = appEl.querySelector(`#packet-count-${personId}`);
      if (countEl) countEl.textContent = count;
      const pct = total > 0 ? (count / total) * 100 : 0;
      const pctEl = appEl.querySelector(`#packet-share-pct-${personId}`);
      if (pctEl) pctEl.textContent = `${pct.toFixed(1)}%`;
      const fillEl = appEl.querySelector(`#packet-share-fill-${personId}`);
      if (fillEl) fillEl.style.width = `${pct}%`;
    }
    totalPacketsEl.textContent = total;
  }

  function updateAll() {
    const t = video.currentTime;
    updatePeopleCount(t);
    updateDwellFeed(t);
    updatePacketCounts(t);
  }

  video.addEventListener('timeupdate', updateAll);
  video.addEventListener('seeked', updateAll);
  video.addEventListener('loadedmetadata', updateAll);

  dwellListEl.addEventListener('click', (e) => {
    const li = e.target.closest('[data-seek]');
    if (!li) return;
    video.currentTime = parseFloat(li.dataset.seek);
  });
}
