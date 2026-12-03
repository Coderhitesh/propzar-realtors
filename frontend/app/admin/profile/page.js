'use client';

import { useState } from 'react';
import api, { setAccessToken } from '@/services/adminApi';
import { useSaver } from '@/hooks/useAdmin';
import { useAuth } from '@/components/admin/AuthProvider';
import { Button, Card, Field, Input, PageHeader } from '@/components/admin/ui';

export default function ProfilePage() {
  const { admin, setAdmin, logout } = useAuth();
  const [p, setP] = useState({ name: admin.name, phone: admin.phone || '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [errs, setErrs] = useState({});
  const [pwErrs, setPwErrs] = useState({});
  const profile = useSaver();
  const password = useSaver();

  const saveProfile = async () => {
    const res = await profile.run(() => api.patch('/auth/me', p), { setErrors: setErrs });
    if (res) setAdmin(res.data);
  };

  const changePassword = async () => {
    if (pw.newPassword !== pw.confirm) return setPwErrs({ confirm: 'Passwords do not match' });
    const res = await password.run(() => api.post('/auth/change-password', { currentPassword: pw.currentPassword, newPassword: pw.newPassword }), { setErrors: setPwErrs, success: 'Password updated. Other sessions were signed out.' });
    if (res) {
      setAccessToken(res.data.accessToken);
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
    }
    return null;
  };

  return (
    <>
      <PageHeader title="My profile" description={`${admin.email} · ${admin.role}`} actions={<Button variant="outline" onClick={logout}>Sign out</Button>} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Profile">
          <div className="space-y-4">
            <Field label="Name" error={errs.name}><Input value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} /></Field>
            <Field label="Phone"><Input value={p.phone} onChange={(e) => setP({ ...p, phone: e.target.value })} /></Field>
            <Field label="Email" hint="Ask a super admin to change your login email"><Input value={admin.email} disabled /></Field>
            <Button onClick={saveProfile} loading={profile.saving}>Save profile</Button>
          </div>
        </Card>
        <Card title="Change password">
          <div className="space-y-4">
            <Field label="Current password" error={pwErrs.currentPassword}><Input type="password" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></Field>
            <Field label="New password" hint="Min 10 characters with upper, lower case and a number" error={pwErrs.newPassword}><Input type="password" autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></Field>
            <Field label="Confirm new password" error={pwErrs.confirm}><Input type="password" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} /></Field>
            <Button onClick={changePassword} loading={password.saving} disabled={!pw.currentPassword || !pw.newPassword}>Update password</Button>
          </div>
        </Card>
      </div>
    </>
  );
}
