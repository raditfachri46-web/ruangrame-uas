import { Suspense } from 'react';
import { connection } from 'next/server';
import { prisma } from '@/lib/prisma';
import TagPopularClient, { TagItem } from './TagPopularClient';

async function TagPopularContent() {
  await connection();

  const [categories, allThreads] = await Promise.all([
    prisma.kategori.findMany({ orderBy: { id: 'asc' } }),
    prisma.thread.findMany({ where: { deletedAt: null } }),
  ]);

  const initialTags: TagItem[] = categories
    .map((cat) => {
      const rawTag = cat.slug.toLowerCase();
      const keyword = rawTag.replace(/-/g, ' ');
      const count = allThreads.filter((thread) => {
        if (thread.kategoriId === cat.id) return true;
        const text = `${thread.judul} ${thread.konten}`.toLowerCase();
        return text.includes(`#${rawTag}`) || text.includes(keyword);
      }).length;

      return {
        slug: cat.slug,
        label: cat.nama,
        count,
      };
    })
    .sort((a, b) => b.count - a.count);

  return <TagPopularClient initialTags={initialTags} />;
}

export default function TagPopularPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#09060e] text-slate-300 flex items-center justify-center">
          Memuat daftar tag populer...
        </div>
      }
    >
      <TagPopularContent />
    </Suspense>
  );
}