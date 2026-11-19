import { NextRequest, NextResponse } from 'next/server';
import { verifyRequestUser } from '@/lib/firebase-admin';
import {
  createStudyRecordForUser,
  deleteStudyRecordForUser,
  listStudyRecordsByUid,
} from '@/src/db/repository.ts';

export async function GET(req: NextRequest) {
  const decoded = await verifyRequestUser(req);
  if (!decoded) {
    return NextResponse.json({ error: 'Unauthorized: Missing or invalid token' }, { status: 401 });
  }
  try {
    const records = await listStudyRecordsByUid(decoded.uid);
    return NextResponse.json({ records });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load study records';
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
      moduleCode?: string;
      title?: string;
      score?: number;
      maxScore?: number;
      studyMinutes?: number;
      notes?: string;
      recordedDate?: string;
    };

    const title = String(body.title || '').trim();
    const moduleCode = String(body.moduleCode || 'NISM-XV').trim();
    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const today = new Date().toISOString().slice(0, 10);
    const record = await createStudyRecordForUser({
      uid: decoded.uid,
      email: decoded.email || 'learner@finverse.edu',
      displayName: typeof decoded.name === 'string' ? decoded.name : undefined,
      moduleCode,
      title,
      score: Number.isFinite(Number(body.score)) ? Number(body.score) : 0,
      maxScore: Number.isFinite(Number(body.maxScore)) && Number(body.maxScore) > 0 ? Number(body.maxScore) : 100,
      studyMinutes: Number.isFinite(Number(body.studyMinutes)) ? Number(body.studyMinutes) : 30,
      notes: String(body.notes || ''),
      recordedDate: String(body.recordedDate || today),
    });

    return NextResponse.json({ record }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create study record';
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
      return NextResponse.json({ error: 'Valid record id is required' }, { status: 400 });
    }

    const deleted = await deleteStudyRecordForUser(decoded.uid, idParam);
    if (!deleted) {
      return NextResponse.json({ error: 'Record not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete study record';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
