export const dynamic = 'force-dynamic';

/**
 * Liest Monitor-Status von UptimeRobot (API-Key in Vercel Env).
 * Env: UPTIMEROBOT_API_KEY
 * Optional: UPTIMEROBOT_PSP_ID (Public Status Page ID, falls genutzt)
 */
export async function GET() {
  const started = Date.now();
  const apiKey = (process.env.UPTIMEROBOT_API_KEY || '').trim();

  if (!apiKey) {
    return Response.json(
      {
        ok: false,
        source: 'none',
        error:
          'UPTIMEROBOT_API_KEY fehlt in den Vercel Environment Variables.',
        monitors: [],
        timestamp: new Date().toISOString(),
        latencyMs: Date.now() - started,
      },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  try {
    const body = new URLSearchParams({
      api_key: apiKey,
      format: 'json',
      logs: '0',
      all_time_uptime_ratio: '1',
      custom_uptime_ratios: '1-7-30-90',
    });

    const res = await fetch('https://api.uptimerobot.com/v2/getMonitors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
      cache: 'no-store',
    });

    const data = await res.json();

    if (data.stat !== 'ok' || !Array.isArray(data.monitors)) {
      return Response.json(
        {
          ok: false,
          source: 'uptimerobot',
          error: data.error?.message || data.message || 'UptimeRobot API Fehler',
          monitors: [],
          timestamp: new Date().toISOString(),
          latencyMs: Date.now() - started,
        },
        { status: 502, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const monitors = data.monitors.map((m) => {
      // 0 = paused, 1 = not checked, 2 = up, 8 = seems down, 9 = down
      const status = Number(m.status);
      const up = status === 2;
      const down = status === 9 || status === 8;
      return {
        id: m.id,
        name: m.friendly_name || m.url || `Monitor ${m.id}`,
        url: m.url || '',
        status,
        statusLabel:
          status === 2
            ? 'Online'
            : status === 9
              ? 'Offline'
              : status === 8
                ? 'Probleme'
                : status === 0
                  ? 'Pausiert'
                  : 'Unbekannt',
        up,
        down,
        uptimeRatio: m.all_time_uptime_ratio
          ? Number(m.all_time_uptime_ratio)
          : null,
        customUptime: m.custom_uptime_ratio
          ? String(m.custom_uptime_ratio).split('-')
          : null,
      };
    });

    const anyDown = monitors.some((m) => m.down);
    const allUp = monitors.length > 0 && monitors.every((m) => m.up || m.status === 0);

    return Response.json(
      {
        ok: !anyDown,
        allUp,
        source: 'uptimerobot',
        monitors,
        timestamp: new Date().toISOString(),
        latencyMs: Date.now() - started,
      },
      { status: anyDown ? 503 : 200, headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  } catch (err) {
    return Response.json(
      {
        ok: false,
        source: 'uptimerobot',
        error: err.message || 'Request fehlgeschlagen',
        monitors: [],
        timestamp: new Date().toISOString(),
        latencyMs: Date.now() - started,
      },
      { status: 502, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
