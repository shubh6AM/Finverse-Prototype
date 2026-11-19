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

  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') || '').trim();
  const baseQuery = 'trashed = false';
  const escaped = q.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  const queryStr = escaped ? `${baseQuery} and name contains '${escaped}'` : baseQuery;

  const url = new URL('https://www.googleapis.com/drive/v3/files');
  url.searchParams.set('pageSize', '25');
  url.searchParams.set('orderBy', 'modifiedTime desc');
  url.searchParams.set('q', queryStr);
  url.searchParams.set('fields', 'files(id,name,mimeType,modifiedTime,webViewLink,size)');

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
    name?: string;
    content?: string;
    mimeType?: string;
  };
  const fileName = (body.name || 'FINVERSE_Study_Note.txt').trim();
  const content = String(body.content || '');
  const contentType = body.mimeType || 'text/plain; charset=UTF-8';

  const boundary = 'finverse_drive_multipart_boundary';
  const metadata = JSON.stringify({
    name: fileName,
    mimeType: contentType.split(';')[0],
  });

  const multipartBody = [
    `--${boundary}`,
    'Content-Type: application/json; charset=UTF-8',
    '',
    metadata,
    `--${boundary}`,
    `Content-Type: ${contentType}`,
    '',
    content,
    `--${boundary}--`,
  ].join('\r\n');

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,modifiedTime,webViewLink,size',
    {
      method: 'POST',
      headers: {
        Authorization: auth,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body: multipartBody,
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
  const fileId = (searchParams.get('fileId') || '').trim();
  if (!fileId) {
    return NextResponse.json({ error: 'fileId is required' }, { status: 400 });
  }

  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}`,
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
