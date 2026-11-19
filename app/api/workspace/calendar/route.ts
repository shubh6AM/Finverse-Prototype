import { NextRequest, NextResponse } from 'next/server';

function extractAuth(req: NextRequest): string | null {
  const auth = req.headers.get('authorization');
  if (!auth || !auth.startsWith('Bearer ')) return null;
  return auth;
}

export async function GET(req: NextRequest) {
  const auth = extractAuth(req);
  if (!auth) {
    return NextResponse.json({ error: 'Missing Google Workspace access token' }, { status: 401 });
  }

  const url = new URL('https://www.googleapis.com/calendar/v3/calendars/primary/events');
  url.searchParams.set('maxResults', '20');
  url.searchParams.set('singleEvents', 'true');
  url.searchParams.set('orderBy', 'startTime');
  url.searchParams.set('timeMin', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());

  const res = await fetch(url.toString(), {
    headers: { Authorization: auth },
    cache: 'no-store',
  });
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}

export async function POST(req: NextRequest) {
  const auth = extractAuth(req);
  if (!auth) {
    return NextResponse.json({ error: 'Missing Google Workspace access token' }, { status: 401 });
  }

  const body = (await req.json()) as {
    summary?: string;
    description?: string;
    startDateTime?: string;
    endDateTime?: string;
  };

  const summary = String(body.summary || '').trim();
  const startDateTime = String(body.startDateTime || '').trim();
  const endDateTime = String(body.endDateTime || '').trim();
  if (!summary || !startDateTime || !endDateTime) {
    return NextResponse.json(
      { error: 'summary, startDateTime, and endDateTime are required' },
      { status: 400 }
    );
  }

  const res = await fetch(
    'https://www.googleapis.com/calendar/v3/calendars/primary/events',
    {
      method: 'POST',
      headers: {
        Authorization: auth,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        summary,
        description: body.description || 'Scheduled from FINVERSE Practical Finance Academy',
        start: { dateTime: new Date(startDateTime).toISOString() },
        end: { dateTime: new Date(endDateTime).toISOString() },
      }),
    }
  );
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}

export async function DELETE(req: NextRequest) {
  const auth = extractAuth(req);
  if (!auth) {
    return NextResponse.json({ error: 'Missing Google Workspace access token' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const eventId = (searchParams.get('eventId') || '').trim();
  if (!eventId) {
    return NextResponse.json({ error: 'eventId is required' }, { status: 400 });
  }

  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(eventId)}`,
    {
      method: 'DELETE',
      headers: { Authorization: auth },
    }
  );
  if (res.status === 204 || res.ok) {
    return NextResponse.json({ ok: true });
  }
  const data = await res.json().catch(() => ({ error: 'Delete failed' }));
  return NextResponse.json(data, { status: res.status });
}
