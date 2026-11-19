import { NextRequest, NextResponse } from 'next/server';

function extractAuth(req: NextRequest): string | null {
  const auth = req.headers.get('authorization');
  if (!auth || !auth.startsWith('Bearer ')) return null;
  return auth;
}

function toBase64Url(input: string): string {
  return Buffer.from(input, 'utf-8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

interface GmailMessageHeader {
  name?: string;
  value?: string;
}

export async function GET(req: NextRequest) {
  const auth = extractAuth(req);
  if (!auth) {
    return NextResponse.json({ error: 'Missing Google Workspace access token' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') || '').trim();

  const listUrl = new URL('https://gmail.googleapis.com/gmail/v1/users/me/messages');
  listUrl.searchParams.set('maxResults', '12');
  if (q) listUrl.searchParams.set('q', q);

  const listRes = await fetch(listUrl.toString(), {
    headers: { Authorization: auth },
    cache: 'no-store',
  });
  const listData = await listRes.json();
  if (!listRes.ok) {
    return NextResponse.json(listData, { status: listRes.status });
  }

  const rawList: { id: string }[] = Array.isArray(listData.messages) ? listData.messages : [];
  const details = await Promise.all(
    rawList.slice(0, 12).map(async (item) => {
      const msgRes = await fetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(item.id)}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=Date`,
        {
          headers: { Authorization: auth },
          cache: 'no-store',
        }
      );
      if (!msgRes.ok) return null;
      const msg = await msgRes.json();
      const headers: GmailMessageHeader[] = msg?.payload?.headers || [];
      const getHeader = (name: string) =>
        headers.find((h) => h.name?.toLowerCase() === name.toLowerCase())?.value || '';

      return {
        id: String(msg.id || item.id),
        threadId: String(msg.threadId || ''),
        subject: getHeader('Subject') || '(No Subject)',
        from: getHeader('From') || 'Unknown sender',
        date: getHeader('Date') || '',
        snippet: String(msg.snippet || ''),
      };
    })
  );

  return NextResponse.json({
    messages: details.filter((m): m is NonNullable<typeof m> => m !== null),
  });
}

export async function POST(req: NextRequest) {
  const auth = extractAuth(req);
  if (!auth) {
    return NextResponse.json({ error: 'Missing Google Workspace access token' }, { status: 401 });
  }

  const body = (await req.json()) as {
    to?: string;
    subject?: string;
    message?: string;
  };
  const to = String(body.to || '').trim();
  const subject = String(body.subject || 'FINVERSE Study Summary').trim();
  const message = String(body.message || '').trim();

  if (!to || !message) {
    return NextResponse.json({ error: 'Recipient and message body are required' }, { status: 400 });
  }

  const rawEmail = [
    `To: ${to}`,
    `Subject: ${subject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    '',
    message,
  ].join('\r\n');

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: auth,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw: toBase64Url(rawEmail) }),
  });

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}

export async function DELETE(req: NextRequest) {
  const auth = extractAuth(req);
  if (!auth) {
    return NextResponse.json({ error: 'Missing Google Workspace access token' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const messageId = (searchParams.get('messageId') || '').trim();
  if (!messageId) {
    return NextResponse.json({ error: 'messageId is required' }, { status: 400 });
  }

  const res = await fetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(messageId)}/trash`,
    {
      method: 'POST',
      headers: { Authorization: auth },
    }
  );
  const data = await res.json().catch(() => ({ ok: true }));
  return NextResponse.json(data, { status: res.status });
}
