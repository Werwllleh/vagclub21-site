import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { jwtVerifyServer } from '@/server-actions/utils/jwt-verify';

const ALL_TAGS = ['slider', 'products', 'partners', 'meet', 'settings', 'blog', 'cars'];

export async function POST(request) {
  const authHeader = request.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    return NextResponse.json({ message: 'Требуется авторизация' }, { status: 401 });
  }

  const payload = await jwtVerifyServer(token);
  if (
    !payload ||
    payload.internal !== true ||
    !['ADMIN', 'SUPERADMIN'].includes(String(payload.role || ''))
  ) {
    return NextResponse.json({ message: 'Недостаточно прав' }, { status: 403 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const all = Boolean(body?.all);
    const rawTags = Array.isArray(body?.tags) ? body.tags : [];
    const rawPaths = Array.isArray(body?.paths) ? body.paths : [];

    const tags = all
      ? ALL_TAGS
      : rawTags.map((t) => String(t || '').trim()).filter(Boolean);

    const paths = rawPaths
      .map((p) => String(p || '').trim())
      .filter((p) => p.startsWith('/'));

    for (const tag of tags) {
      // { expire: 0 } — немедленная инвалидация (без отдачи устаревшей страницы на первом хите)
      revalidateTag(tag, { expire: 0 });
    }

    if (all) {
      revalidatePath('/', 'layout');
    } else {
      for (const p of paths) {
        revalidatePath(p);
      }
    }

    return NextResponse.json({
      ok: true,
      all,
      tags,
      paths: all ? ['/ (layout)'] : paths,
    });
  } catch (error) {
    console.error('Ошибка /api/revalidate:', error);
    return NextResponse.json({ message: 'Не удалось сбросить кеш' }, { status: 500 });
  }
}
