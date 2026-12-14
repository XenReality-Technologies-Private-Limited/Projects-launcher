import './style.css';
import { requireAuth } from './login.js';
import { loadWastelinkData } from './db.js';
import { renderDashboard } from './dashboard.js';

// clip2_final.mp4 / clip2_metrics.db were uploaded to a private S3 bucket
// (xenreality-ar, ap-south-1) rather than the public CloudFront bucket every
// other PoC's assets are served from — the browser can't fetch a private S3
// object directly. These URLs follow the fleet's normal convention; swap
// them in once the two files are made public / copied to CloudFront.
const CF    = 'https://d2uimaqek2eby3.cloudfront.net/Wastelink';
const VIDEO = `${CF}/clip2_final.mp4`;
const DB    = `${CF}/clip2_metrics.db?v=${Date.now()}`;

async function bootstrap() {
  const appEl = document.getElementById('app');

  appEl.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:center;min-height:100vh;
                flex-direction:column;gap:16px;color:#6b7280;font-family:system-ui,sans-serif;">
      <div style="font-size:1.1rem;font-weight:600;">Loading Wastelink Dashboard&hellip;</div>
      <div style="font-size:0.85rem;">Fetching database from CloudFront</div>
    </div>`;

  try {
    const data = await loadWastelinkData(DB);
    renderDashboard(appEl, { videoUrl: VIDEO }, data);
  } catch (err) {
    appEl.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:center;min-height:100vh;
                  flex-direction:column;gap:12px;color:#6b7280;font-family:system-ui,sans-serif;
                  padding:24px;text-align:center;">
        <div style="font-size:1.1rem;font-weight:600;color:#b91c1c;">Failed to load dashboard</div>
        <div style="font-size:0.85rem;font-family:monospace;color:#ef4444;">${err?.message || 'Unknown error'}</div>
      </div>`;
  }
}

requireAuth(bootstrap);
