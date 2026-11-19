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
  const spreadsheetId = (searchParams.get('spreadsheetId') || '').trim();
  const requestedSheet = (searchParams.get('sheetName') || '').trim();

  // If no spreadsheetId, list user's Google Sheets via Drive API
  if (!spreadsheetId) {
    const driveUrl = new URL('https://www.googleapis.com/drive/v3/files');
    driveUrl.searchParams.set('pageSize', '20');
    driveUrl.searchParams.set('orderBy', 'modifiedTime desc');
    driveUrl.searchParams.set(
      'q',
      "mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false"
    );
    driveUrl.searchParams.set('fields', 'files(id,name,modifiedTime,webViewLink)');

    const res = await fetch(driveUrl.toString(), {
      headers: { Authorization: auth },
      cache: 'no-store',
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  }

  // Always fetch spreadsheet metadata first to discover real sheet tab names (never hardcode Sheet1)
  const metaRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}?fields=spreadsheetId,properties.title,spreadsheetUrl,sheets.properties(sheetId,title)`,
    {
      headers: { Authorization: auth },
      cache: 'no-store',
    }
  );
  const metaData = await metaRes.json();
  if (!metaRes.ok) {
    return NextResponse.json(metaData, { status: metaRes.status });
  }

  const sheetTitles: string[] = Array.isArray(metaData.sheets)
    ? metaData.sheets
        .map((s: { properties?: { title?: string } }) => s.properties?.title)
        .filter((t: unknown): t is string => typeof t === 'string' && t.length > 0)
    : [];

  const activeSheet =
    requestedSheet && sheetTitles.includes(requestedSheet)
      ? requestedSheet
      : sheetTitles[0] || '';

  let values: string[][] = [];
  if (activeSheet) {
    const safeRange = `'${activeSheet.replace(/'/g, "''")}'!A1:J30`;
    const valRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(safeRange)}`,
      {
        headers: { Authorization: auth },
        cache: 'no-store',
      }
    );
    if (valRes.ok) {
      const valData = await valRes.json();
      if (Array.isArray(valData.values)) {
        values = valData.values;
      }
    }
  }

  return NextResponse.json({
    spreadsheetId: metaData.spreadsheetId,
    title: metaData.properties?.title || 'Untitled Spreadsheet',
    spreadsheetUrl: metaData.spreadsheetUrl || '',
    sheetTitles,
    activeSheet,
    values,
  });
}

export async function POST(req: NextRequest) {
  const auth = extractAuth(req);
  if (!auth) {
    return NextResponse.json({ error: 'Missing Google Workspace access token' }, { status: 401 });
  }

  const body = (await req.json()) as {
    action?: 'create' | 'append';
    title?: string;
    spreadsheetId?: string;
    sheetName?: string;
    rows?: (string | number)[][];
  };

  if (body.action === 'append') {
    const spreadsheetId = String(body.spreadsheetId || '').trim();
    const sheetName = String(body.sheetName || '').trim();
    const rows = Array.isArray(body.rows) ? body.rows : [];
    if (!spreadsheetId || !sheetName || rows.length === 0) {
      return NextResponse.json(
        { error: 'spreadsheetId, sheetName, and rows are required' },
        { status: 400 }
      );
    }

    const safeRange = `'${sheetName.replace(/'/g, "''")}'!A1`;
    const res = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(safeRange)}:append?valueInputOption=USER_ENTERED`,
      {
        method: 'POST',
        headers: {
          Authorization: auth,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ values: rows }),
      }
    );
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  }

  // Create a new FINVERSE Finance & NISM XV Tracker Spreadsheet
  const title = (body.title || 'FINVERSE Finance & NISM XV Study Tracker').trim();
  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: auth,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title },
      sheets: [{ properties: { title: 'Study Tracker' } }],
    }),
  });
  const created = await createRes.json();
  if (!createRes.ok) {
    return NextResponse.json(created, { status: createRes.status });
  }

  const initialRows =
    Array.isArray(body.rows) && body.rows.length > 0
      ? body.rows
      : [
          ['Date', 'Module / Chapter', 'Topic', 'Score', 'Max Marks', 'Study Minutes', 'Notes'],
          [
            new Date().toISOString().slice(0, 10),
            'NISM-XV Ch 1',
            'Research Analyst Profession & SEBI Regs',
            85,
            100,
            45,
            'Initialized from FINVERSE',
          ],
        ];

  await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(created.spreadsheetId)}/values/${encodeURIComponent("'Study Tracker'!A1")}:append?valueInputOption=USER_ENTERED`,
    {
      method: 'POST',
      headers: {
        Authorization: auth,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: initialRows }),
    }
  );

  return NextResponse.json(
    {
      spreadsheetId: created.spreadsheetId,
      title: created.properties?.title || title,
      spreadsheetUrl: created.spreadsheetUrl || '',
    },
    { status: 201 }
  );
}
