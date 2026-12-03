'use client';

import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Check, Minus } from 'lucide-react';
import api from '@/services/adminApi';
import { useForm, useSaver } from '@/hooks/useAdmin';
import { RequirePerm } from '@/components/admin/AdminShell';
import { useAuth } from '@/components/admin/AuthProvider';
import { Badge, Button, Card, Field, Input, Modal, PageHeader, Select, Table, Toggle, useUi } from '@/components/admin/ui';
import { formatDate } from '@/lib/format';

const EMPTY = { name: '', email: '', password: '', role: 'editor', phone: '', active: true };
const ROLE_COLOR = { superadmin: 'wine', admin: 'blue', editor: 'gray' };

export default function UsersAdmin() {
  return (
    <RequirePerm perm="users">
      <Users />
    </RequirePerm>
  );
}

function Users() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const form = useForm(EMPTY);
  const { saving, run } = useSaver();
  const { confirm, toast } = useUi();
  const { admin } = useAuth();

  const load = () => api.get('/admin/users').then((j) => setUsers(j.data)).finally(() => setLoading(false));
  useEffect(() => {
    load();
    api.get('/admin/roles').then((j) => setRoles(j.data));
  }, []);

  const open = (u) => {
    form.setValues(u ? { ...EMPTY, ...u, password: '' } : EMPTY);
    form.setErrors({});
    setEditing(u || 'new');
  };

  const save = async () => {
    const { name, email, password, role, phone, active } = form.values;
    const body = { name, email, role, phone, active, ...(password ? { password } : {}) };
    const res = await run(() => (editing === 'new' ? api.post('/admin/users', { ...body, password }) : api.put(`/admin/users/${editing._id}`, body)), { setErrors: form.setErrors });
    if (res) {
      setEditing(null);
      load();
    }
  };

  const remove = async (u) => {
    if (!(await confirm({ title: 'Delete admin user?', message: `${u.name} (${u.email}) will lose access immediately.` }))) return;
    try {
      await api.del(`/admin/users/${u._id}`);
      toast('User deleted');
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  return (
    <>
      <PageHeader title="Admin users" description="Manage who can access the admin panel and what they can do." actions={<Button onClick={() => open(null)}><Plus size={15} /> Add user</Button>} />
      <Card bodyClass="">
        <Table
          loading={loading}
          rows={users}
          columns={[
            { key: 'name', label: 'User', render: (u) => (<div><p className="font-semibold text-ink-900">{u.name}{u._id === admin._id && <span className="ml-2 text-[11px] text-ink-400">(you)</span>}</p><p className="text-[12px] text-ink-500">{u.email}</p></div>) },
            { key: 'role', label: 'Role', render: (u) => <Badge color={ROLE_COLOR[u.role]}>{u.role}</Badge> },
            { key: 'active', label: 'Status', render: (u) => <Badge color={u.active ? 'green' : 'gray'}>{u.active ? 'Active' : 'Disabled'}</Badge> },
            { key: 'lastLoginAt', label: 'Last login', render: (u) => (u.lastLoginAt ? formatDate(u.lastLoginAt) : 'Never') },
            {
              key: 'a',
              label: '',
              className: 'text-right',
              render: (u) => (
                <div className="flex justify-end gap-1">
                  <Button size="sm" variant="ghost" onClick={() => open(u)} aria-label="Edit"><Pencil size={14} /></Button>
                  {u._id !== admin._id && <Button size="sm" variant="danger-ghost" onClick={() => remove(u)} aria-label="Delete"><Trash2 size={14} /></Button>}
                </div>
              ),
            },
          ]}
        />
      </Card>

      {roles && (
        <Card title="Role permissions" className="mt-6" bodyClass="overflow-x-auto">
          <table className="w-full min-w-[520px] text-[13px]">
            <thead>
              <tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-ink-500">
                <th className="px-5 py-3">Area</th>
                {roles.roles.map((r) => <th key={r} className="px-5 py-3 capitalize">{r}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {Object.entries(roles.permissions).map(([perm, allowed]) => (
                <tr key={perm}>
                  <td className="px-5 py-2.5 capitalize text-ink-800">{perm}</td>
                  {roles.roles.map((r) => (
                    <td key={r} className="px-5 py-2.5">{allowed.includes(r) ? <Check size={15} className="text-emerald-700" /> : <Minus size={15} className="text-ink-300" />}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'Add admin user' : 'Edit admin user'}
        footer={<><Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button><Button onClick={save} loading={saving}>Save</Button></>}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" required error={form.errors.name}><Input {...form.bind('name')} /></Field>
          <Field label="Email" required error={form.errors.email}><Input type="email" {...form.bind('email')} /></Field>
          <Field label={editing === 'new' ? 'Password' : 'New password'} required={editing === 'new'} hint="Min 10 chars with upper, lower case and a number" error={form.errors.password}>
            <Input type="password" autoComplete="new-password" {...form.bind('password')} placeholder={editing === 'new' ? '' : 'Leave blank to keep current'} />
          </Field>
          <Field label="Phone"><Input {...form.bind('phone')} /></Field>
          <Field label="Role">
            <Select value={form.values.role} onChange={(e) => form.set('role', e.target.value)} options={[{ value: 'editor', label: 'Editor – content only' }, { value: 'admin', label: 'Admin – content, leads & settings' }, { value: 'superadmin', label: 'Super admin – everything' }]} />
          </Field>
          <div className="pt-6"><Toggle checked={form.values.active} onChange={(x) => form.set('active', x)} label="Active" /></div>
        </div>
      </Modal>
    </>
  );
}
