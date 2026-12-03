import AdminRoot from '@/components/admin/AdminShell';

export const metadata = {
  title: { default: 'Admin', template: '%s · Propzar Admin' },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({ children }) {
  return <AdminRoot>{children}</AdminRoot>;
}
