import { buildMetadata } from '@/lib/seo';
import BlogListing from '@/components/site/BlogListing';

export const revalidate = 300;

export async function generateMetadata({ searchParams }) {
  const sp = await searchParams;
  const page = Number(sp?.page) || 1;
  return buildMetadata({ key: 'blog', title: 'Real Estate Insights', path: page > 1 ? `/blog?page=${page}` : '/blog' });
}

export default async function BlogIndex({ searchParams }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp?.page) || 1);
  return <BlogListing page={page} basePath="/blog" title="Real estate insights" intro="Buyer guides, neighbourhood notes and market context for Sohna and South of Gurugram." />;
}

