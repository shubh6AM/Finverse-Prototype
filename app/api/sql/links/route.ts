import { NextRequest, NextResponse } from 'next/server';
import { verifyRequestUser } from '@/lib/firebase-admin';
import {
  createWorkspaceLinkForUser,
  deleteWorkspaceLinkForUser,
  listWorkspaceLinksByUid,
} from '@/src/db/repository.ts';

export async function GET(req: NextRequest) {
  const decoded = await verifyRequestUser(req);
  if (!decoded) {
    return NextResponse.json({ error: 'Unauthorized: Missing or invalid token' }, { status: 401 });
  }
  try {
    const links = await listWorkspaceLinksByUid(decoded.uid);
    return NextResponse.json({ links });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load pinned Workspace items';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const decoded = await verifyRequestUser(req);
  if (!decoded) {
    return NextResponse.json({ error: 'Unauthorized: Missing or invalid token' }, { status: 401 });
  }
  try {
    const body = (await req.json()) as {
      provider?: string;
      externalId?: string;
      title?: string;
      url?: string;
      summary?: string;
    };

    const provider = String(body.provider || 'drive').trim();
    const externalId = String(body.externalId || '').trim();
    const title = String(body.title || '').trim();
    if (!externalId || !title) {
      return NextResponse.json({ error: 'externalId and title are required' }, { status: 400 });
    }

    const link = await createWorkspaceLinkForUser({
      uid: decoded.uid,
      email: decoded.email || 'learner@finverse.edu',
      displayName: typeof decoded.name === 'string' ? decoded.name : undefined,
      provider,
      externalId,
      title,
      url: String(body.url || ''),
      summary: String(body.summary || ''),
    });

    return NextResponse.json({ link }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to pin Workspace resource';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const decoded = await verifyRequestUser(req);
  if (!decoded) {
    return NextResponse.json({ error: 'Unauthorized: Missing or invalid token' }, { status: 401 });
  }
  try {
    const { searchParams } = new URL(req.url);
    const idParam = Number(searchParams.get('id'));
    if (!Number.isInteger(idParam) || idParam <= 0) {
      return NextResponse.json({ error: 'Valid link id is required' }, { status: 400 });
    }

    const deleted = await deleteWorkspaceLinkForUser(decoded.uid, idParam);
    if (!deleted) {
      return NextResponse.json({ error: 'Pinned item not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to unpin item';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
