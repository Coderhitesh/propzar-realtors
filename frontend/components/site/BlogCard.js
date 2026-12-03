import Link from 'next/link';
import { Clock, ArrowUpRight } from 'lucide-react';
import SafeImage from './SafeImage';
import { formatDate, mediaUrl, cx } from '@/lib/format';

export default function BlogCard({ post, large = false }) {
  const href = `/blog/${post.slug}`;
  return (
    <article className={cx('group card flex h-full flex-col overflow-hidden transition duration-500 hover:-translate-y-1 hover:shadow-(--shadow-lift)', large && 'lg:grid lg:grid-cols-2')}>
      <Link href={href} className={cx('relative block overflow-hidden', large ? 'aspect-[16/10] lg:aspect-auto lg:min-h-[380px]' : 'aspect-[16/10]')} tabIndex={-1} aria-hidden="true">
        <SafeImage
          src={post.featuredImage?.url ? mediaUrl(post.featuredImage.url) : ''}
          alt={post.featuredImage?.alt || post.title}
          fill
          sizes={large ? '(min-width:1024px) 50vw, 100vw' : '(min-width:1024px) 33vw, 100vw'}
          className="object-cover transition duration-700 group-hover:scale-105"
        />
        {post.category?.name && (
          <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-wine-700 shadow-sm">{post.category.name}</span>
        )}
      </Link>
      <div className={cx('flex flex-1 flex-col p-6', large && 'lg:justify-center lg:p-10')}>
        <p className="flex items-center gap-3 text-[12.5px] font-semibold text-ink-400">
          {post.publishedAt && <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>}
          {post.readingTime ? (
            <span className="flex items-center gap-1"><Clock size={13} /> {post.readingTime} min read</span>
          ) : null}
        </p>
        <h3 className={cx('mt-3 font-bold leading-snug', large ? 'text-2xl lg:text-3xl' : 'text-[1.2rem]')}>
          <Link href={href} className="transition-colors hover:text-wine-700">{post.title}</Link>
        </h3>
        {post.excerpt && <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-ink-600">{post.excerpt}</p>}
        <Link href={href} className="link-arrow mt-auto pt-5">
          Read article <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}
