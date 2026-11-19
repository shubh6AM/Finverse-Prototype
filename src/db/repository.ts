import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  studyRecords,
  users,
  workspaceLinks,
  type SqlStudyRecord,
  type SqlUser,
  type SqlWorkspaceLink,
} from './schema.ts';

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName?: string
): Promise<SqlUser> {
  try {
    const safeEmail = email || 'learner@finverse.edu';
    const safeName = (displayName || 'FINVERSE Learner').slice(0, 120);
    const result = await db
      .insert(users)
      .values({
        uid,
        email: safeEmail,
        displayName: safeName,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: safeEmail,
          displayName: safeName,
          updatedAt: new Date(),
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database query failed in getOrCreateUser:', error);
    throw new Error('Unable to sync user profile right now.', { cause: error });
  }
}

export async function listStudyRecordsByUid(uid: string): Promise<SqlStudyRecord[]> {
  try {
    const rows = await db
      .select({
        id: studyRecords.id,
        userId: studyRecords.userId,
        moduleCode: studyRecords.moduleCode,
        title: studyRecords.title,
        score: studyRecords.score,
        maxScore: studyRecords.maxScore,
        studyMinutes: studyRecords.studyMinutes,
        notes: studyRecords.notes,
        recordedDate: studyRecords.recordedDate,
        createdAt: studyRecords.createdAt,
      })
      .from(studyRecords)
      .innerJoin(users, eq(studyRecords.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(studyRecords.createdAt))
      .limit(100);

    return rows;
  } catch (error) {
    console.error('Database query failed in listStudyRecordsByUid:', error);
    throw new Error('Unable to load study ledger records right now.', { cause: error });
  }
}

export async function createStudyRecordForUser(params: {
  uid: string;
  email: string;
  displayName?: string;
  moduleCode: string;
  title: string;
  score: number;
  maxScore: number;
  studyMinutes: number;
  notes: string;
  recordedDate: string;
}): Promise<SqlStudyRecord> {
  try {
    const userRow = await getOrCreateUser(params.uid, params.email, params.displayName);
    const inserted = await db
      .insert(studyRecords)
      .values({
        userId: userRow.id,
        moduleCode: params.moduleCode.slice(0, 60),
        title: params.title.slice(0, 200),
        score: Math.max(0, Math.round(params.score)),
        maxScore: Math.max(1, Math.round(params.maxScore)),
        studyMinutes: Math.max(0, Math.round(params.studyMinutes)),
        notes: params.notes.slice(0, 2000),
        recordedDate: params.recordedDate.slice(0, 20),
      })
      .returning();

    return inserted[0];
  } catch (error) {
    console.error('Database query failed in createStudyRecordForUser:', error);
    throw new Error('Unable to save study ledger record right now.', { cause: error });
  }
}

export async function deleteStudyRecordForUser(uid: string, recordId: number): Promise<boolean> {
  try {
    const userRows = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (!userRows[0]) return false;
    const deleted = await db
      .delete(studyRecords)
      .where(and(eq(studyRecords.id, recordId), eq(studyRecords.userId, userRows[0].id)))
      .returning({ id: studyRecords.id });
    return deleted.length > 0;
  } catch (error) {
    console.error('Database query failed in deleteStudyRecordForUser:', error);
    throw new Error('Unable to remove study ledger record right now.', { cause: error });
  }
}

export async function listWorkspaceLinksByUid(uid: string): Promise<SqlWorkspaceLink[]> {
  try {
    const rows = await db
      .select({
        id: workspaceLinks.id,
        userId: workspaceLinks.userId,
        provider: workspaceLinks.provider,
        externalId: workspaceLinks.externalId,
        title: workspaceLinks.title,
        url: workspaceLinks.url,
        summary: workspaceLinks.summary,
        createdAt: workspaceLinks.createdAt,
      })
      .from(workspaceLinks)
      .innerJoin(users, eq(workspaceLinks.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(workspaceLinks.createdAt))
      .limit(100);

    return rows;
  } catch (error) {
    console.error('Database query failed in listWorkspaceLinksByUid:', error);
    throw new Error('Unable to load pinned Workspace resources right now.', { cause: error });
  }
}

export async function createWorkspaceLinkForUser(params: {
  uid: string;
  email: string;
  displayName?: string;
  provider: string;
  externalId: string;
  title: string;
  url: string;
  summary: string;
}): Promise<SqlWorkspaceLink> {
  try {
    const userRow = await getOrCreateUser(params.uid, params.email, params.displayName);
    const inserted = await db
      .insert(workspaceLinks)
      .values({
        userId: userRow.id,
        provider: params.provider.slice(0, 30),
        externalId: params.externalId.slice(0, 200),
        title: params.title.slice(0, 240),
        url: params.url.slice(0, 500),
        summary: params.summary.slice(0, 1000),
      })
      .returning();

    return inserted[0];
  } catch (error) {
    console.error('Database query failed in createWorkspaceLinkForUser:', error);
    throw new Error('Unable to pin Workspace item right now.', { cause: error });
  }
}

export async function deleteWorkspaceLinkForUser(uid: string, linkId: number): Promise<boolean> {
  try {
    const userRows = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (!userRows[0]) return false;
    const deleted = await db
      .delete(workspaceLinks)
      .where(and(eq(workspaceLinks.id, linkId), eq(workspaceLinks.userId, userRows[0].id)))
      .returning({ id: workspaceLinks.id });
    return deleted.length > 0;
  } catch (error) {
    console.error('Database query failed in deleteWorkspaceLinkForUser:', error);
    throw new Error('Unable to unpin Workspace item right now.', { cause: error });
  }
}
