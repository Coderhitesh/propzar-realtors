import { notFound } from 'next/navigation';
import { getBlogCategories } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import BlogListing from '@/components/site/BlogListing';

export const revalidate = 300;

export async function generateMetadata({ params, searchParams }) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const cat = (await getBlogCategories()).find((c) => c.slug === slug);
  if (!cat) return { title: 'Category not found', robots: { index: false } };
  const page = Number(sp?.page) || 1;
  return buildMetadata({
    title: `${cat.name} – Real Estate Insights`,
    description: cat.description,
    path: `/blog/category/${cat.slug}${page > 1 ? `?page=${page}` : ''}`,
    seo: cat.seo,
  });
}

export default async function BlogCategoryPage({ params, searchParams }) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const cat = (await getBlogCategories()).find((c) => c.slug === slug);
  if (!cat) notFound();
  return (
    <BlogListing
      page={Math.max(1, Number(sp?.page) || 1)}
      category={cat}
      basePath={`/blog/category/${cat.slug}`}
      title={cat.name}
      intro={cat.description}
      crumbs={[{ label: 'Blog', href: '/blog' }, { label: cat.name }]}
    />
  );
}
