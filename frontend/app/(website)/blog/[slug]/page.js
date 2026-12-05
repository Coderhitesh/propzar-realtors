import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSettings, getBlog } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { articleSchema } from '@/lib/schema';
import { formatDate, mediaUrl } from '@/lib/format';
import { Breadcrumbs, RichText } from '@/components/site/ui';
import JsonLd from '@/components/site/JsonLd';
import BlogCard from '@/components/site/BlogCard';
import EnquiryForm from '@/components/site/EnquiryForm';

export const revalidate = 600;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getBlog(slug);
  if (!post) return { title: 'Article not found', robots: { index: false } };
  return buildMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    image: post.featuredImage?.url,
    seo: post.seo,
    type: 'article',
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
  });
}

export default async function BlogPost({ params }) {
  const { slug } = await params;
  const [post, { site, seo }] = await Promise.all([getBlog(slug), getSettings()]);
  if (!post) notFound();

  return (
    <>
      <JsonLd data={articleSchema(post, seo.siteUrl, site)} />
      <article>
        <header className="bg-pearl pt-[72px] lg:pt-[118px]">
          <div className="container-x max-w-[1000px] pb-14 pt-10 sm:pb-20">
            <Breadcrumbs
              siteUrl={seo.siteUrl}
              items={[
                { label: 'Blog', href: '/blog' },
                ...(post.category ? [{ label: post.category.name, href: `/blog/category/${post.category.slug}` }] : []),
                { label: post.title },
              ]}
            />
            {post.category && (
              <Link href={`/blog/category/${post.category.slug}`} className="eyebrow mt-10">
                {post.category.name}
              </Link>
            )}
            <h1 className="mt-5 font-display text-[2.3rem] font-bold leading-[1.06] text-ink-900 sm:text-5xl lg:text-[3.6rem]">{post.title}</h1>
            {post.excerpt && <p className="lede mt-6 max-w-3xl">{post.excerpt}</p>}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-ink-300/60 pt-6 text-[13px] text-ink-600">
              <span>
                By <span className="font-semibold text-ink-900">{post.authorName || site.siteName}</span>
              </span>
              {post.publishedAt && <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>}
              <span>{post.readingTime || 1} min read</span>
            </div>
          </div>
        </header>

        {post.featuredImage?.url && (
          <div className="container-x -mt-px max-w-[1200px]">
            <div className="relative aspect-[16/8] overflow-hidden rounded-3xl">
              <Image src={mediaUrl(post.featuredImage.url)} alt={post.featuredImage.alt || post.title} fill priority sizes="(min-width:1200px) 1200px, 100vw" className="object-cover" />
            </div>
          </div>
        )}

        <div className="container-x grid max-w-[1200px] gap-14 py-14 sm:py-20 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <RichText html={post.content} />
            {post.tags?.length > 0 && (
              <ul className="mt-12 flex flex-wrap gap-2 border-t border-line pt-8">
                {post.tags.map((t) => (
                  <li key={t} className="border border-line px-3 py-1.5 text-[12px] text-ink-600">#{t}</li>
                ))}
              </ul>
            )}
            {(post.authorBio || post.authorName) && (
              <div className="mt-12 flex gap-5 card p-7">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-wine-800 font-display text-xl text-white">{(post.authorName || 'P')[0]}</span>
                <div>
                  <p className="field-label !mb-1">Written by</p>
                  <p className="font-display text-xl text-ink-900">{post.authorName || site.siteName}</p>
                  {post.authorBio && <p className="mt-2 text-[15px] leading-relaxed text-ink-600">{post.authorBio}</p>}
                </div>
              </div>
            )}
          </div>
          <aside className="lg:col-span-4">
            <div className="sticky top-[110px] border border-line bg-white p-7">
              <p className="eyebrow">Looking to buy?</p>
              <p className="mt-3 font-display text-2xl font-bold text-ink-900">Get a shortlist from a Propzar consultant</p>
              <div className="mt-6">
                <EnquiryForm source={`blog:${post.slug}`} compact showBudget={false} />
              </div>
            </div>
          </aside>
        </div>
      </article>

      {post.related?.length > 0 && (
        <section className="border-t border-line bg-pearl py-20">
          <div className="container-x">
            <p className="eyebrow">Keep reading</p>
            <h2 className="h-section mt-4">Related articles</h2>
            <div className="mt-12 grid gap-10 md:grid-cols-3">
              {post.related.map((r) => (
                <BlogCard key={r._id} post={r} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
