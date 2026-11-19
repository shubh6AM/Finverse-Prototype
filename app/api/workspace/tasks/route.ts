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
  const taskListId = (searchParams.get('taskListId') || '').trim();

  const listsRes = await fetch('https://tasks.googleapis.com/tasks/v1/users/@me/lists', {
    headers: { Authorization: auth },
    cache: 'no-store',
  });
  const listsData = await listsRes.json();
  if (!listsRes.ok) {
    return NextResponse.json(listsData, { status: listsRes.status });
  }

  const lists: { id: string; title: string }[] = Array.isArray(listsData.items)
    ? listsData.items
    : [];
  const activeListId = taskListId || lists[0]?.id || '@default';

  const tasksUrl = new URL(
    `https://tasks.googleapis.com/tasks/v1/lists/${encodeURIComponent(activeListId)}/tasks`
  );
  tasksUrl.searchParams.set('showCompleted', 'true');
  tasksUrl.searchParams.set('maxResults', '40');

  const tasksRes = await fetch(tasksUrl.toString(), {
    headers: { Authorization: auth },
    cache: 'no-store',
  });
  const tasksData = await tasksRes.json();
  if (!tasksRes.ok) {
    return NextResponse.json(tasksData, { status: tasksRes.status });
  }

  return NextResponse.json({
    lists,
    activeListId,
    tasks: Array.isArray(tasksData.items) ? tasksData.items : [],
  });
}

export async function POST(req: NextRequest) {
  const auth = extractAuth(req);
  if (!auth) {
    return NextResponse.json({ error: 'Missing Google Workspace access token' }, { status: 401 });
  }

  const body = (await req.json()) as {
    taskListId?: string;
    title?: string;
    notes?: string;
    dueDate?: string;
  };
  const taskListId = (body.taskListId || '@default').trim();
  const title = String(body.title || '').trim();
  if (!title) {
    return NextResponse.json({ error: 'Task title is required' }, { status: 400 });
  }

  const payload: Record<string, string> = {
    title,
    notes: body.notes || 'Created via FINVERSE Study Hub',
  };
  if (body.dueDate) {
    payload.due = new Date(`${body.dueDate}T00:00:00.000Z`).toISOString();
  }

  const res = await fetch(
    `https://tasks.googleapis.com/tasks/v1/lists/${encodeURIComponent(taskListId)}/tasks`,
    {
      method: 'POST',
      headers: {
        Authorization: auth,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    }
  );
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}

export async function PATCH(req: NextRequest) {
  const auth = extractAuth(req);
  if (!auth) {
    return NextResponse.json({ error: 'Missing Google Workspace access token' }, { status: 401 });
  }

  const body = (await req.json()) as {
    taskListId?: string;
    taskId?: string;
    status?: 'needsAction' | 'completed';
  };
  const taskListId = (body.taskListId || '@default').trim();
  const taskId = String(body.taskId || '').trim();
  const status = body.status === 'completed' ? 'completed' : 'needsAction';
  if (!taskId) {
    return NextResponse.json({ error: 'taskId is required' }, { status: 400 });
  }

  const res = await fetch(
    `https://tasks.googleapis.com/tasks/v1/lists/${encodeURIComponent(taskListId)}/tasks/${encodeURIComponent(taskId)}`,
    {
      method: 'PATCH',
      headers: {
        Authorization: auth,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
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
  const taskListId = (searchParams.get('taskListId') || '@default').trim();
  const taskId = (searchParams.get('taskId') || '').trim();
  if (!taskId) {
    return NextResponse.json({ error: 'taskId is required' }, { status: 400 });
  }

  const res = await fetch(
    `https://tasks.googleapis.com/tasks/v1/lists/${encodeURIComponent(taskListId)}/tasks/${encodeURIComponent(taskId)}`,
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
