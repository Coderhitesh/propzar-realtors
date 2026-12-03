import Link from 'next/link';
import { getSettings, getBlogs, getBlogCategories } from '@/lib/api';
import { cx } from '@/lib/format';
import BlogCard from './BlogCard';
import Pagination from './Pagination';
import { PageHero, EmptyState } from './ui';

export default async function BlogListing({ page, category, basePath, title, intro, crumbs }) {
  const [{ seo }, result, cats] = await Promise.all([
    getSettings(),
    getBlogs({ page, limit: 9, category: category?.slug }),
    getBlogCategories(),
  ]);
  const posts = result.data || [];
  const meta = result.meta || { page: 1, pages: 1 };
  const [lead, ...rest] = page === 1 && !category ? posts : [null, ...posts];

  return (
    <>
      <PageHero eyebrow="Journal" title={title} intro={intro} crumbs={crumbs || [{ label: 'Blog' }]} siteUrl={seo.siteUrl} />
      <section className="py-14 sm:py-20">
        <div className="container-x">
          {cats.length > 0 && (
            <nav aria-label="Blog categories" className="no-scrollbar -mx-5 mb-14 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
              <Link href="/blog" className={cx('shrink-0 rounded-full border px-4 py-2 text-[13px] font-semibold', !category ? 'border-ink-900 bg-ink-900 text-white' : 'border-line bg-white text-ink-700 hover:border-ink-900')}>
                All
              </Link>
              {cats.map((c) => (
                <Link
                  key={c._id}
                  href={`/blog/category/${c.slug}`}
                  className={cx('shrink-0 rounded-full border px-4 py-2 text-[13px] font-semibold', category?.slug === c.slug ? 'border-ink-900 bg-ink-900 text-white' : 'border-line bg-white text-ink-700 hover:border-ink-900')}
                >
                  {c.name}
                  {c.count ? <span className="ml-1.5 opacity-50">{c.count}</span> : null}
                </Link>
              ))}
            </nav>
          )}

          {posts.length === 0 ? (
            <EmptyState title="Articles coming soon" text="We’re preparing guides on buying property in Sohna and South of Gurugram. Check back shortly." />
          ) : (
            <>
              {lead && (
                <div className="mb-16 border-b border-line pb-16">
                  <BlogCard post={lead} large />
                </div>
              )}
              <div className="grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
                {rest.filter(Boolean).map((p) => (
                  <BlogCard key={p._id} post={p} />
                ))}
              </div>
              <Pagination page={meta.page} pages={meta.pages} basePath={basePath} />
            </>
          )}
        </div>
      </section>
    </>
  );
}
