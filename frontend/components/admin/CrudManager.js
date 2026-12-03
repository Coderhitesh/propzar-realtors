'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api from '@/services/adminApi';
import { useList, useForm, useSaver } from '@/hooks/useAdmin';
import { Button, Card, Input, Modal, PageHeader, Pager, Table, Empty, useUi } from './ui';

/**
 * Generic list + modal form manager for simple collections.
 * renderForm({ values, set, bind, errors }) renders the form body.
 */
export default function CrudManager({
  title,
  description,
  endpoint,
  columns,
  emptyItem,
  renderForm,
  toBody = (v) => v,
  fromDoc = (d) => d,
  itemLabel = 'item',
  modalSize = 'md',
  searchable = true,
  extraFilters,
  initialParams = {},
  toggleField,
}) {
  const list = useList(endpoint, { limit: 50, ...initialParams });
  const [editing, setEditing] = useState(null); // null | 'new' | doc
  const form = useForm(emptyItem);
  const { saving, run } = useSaver();
  const { confirm, toast } = useUi();

  const openNew = () => {
    form.setValues(structuredClone(emptyItem));
    form.setErrors({});
    setEditing('new');
  };
  const openEdit = (doc) => {
    form.setValues({ ...structuredClone(emptyItem), ...fromDoc(structuredClone(doc)) });
    form.setErrors({});
    setEditing(doc);
  };

  const save = async () => {
    const body = toBody(structuredClone(form.values));
    ['_id', 'createdAt', 'updatedAt', 'count'].forEach((k) => delete body[k]);
    const res = await run(() => (editing === 'new' ? api.post(endpoint, body) : api.put(`${endpoint}/${editing._id}`, body)), { setErrors: form.setErrors });
    if (res) {
      setEditing(null);
      list.reload();
    }
  };

  const remove = async (doc) => {
    if (!(await confirm({ title: `Delete ${itemLabel}?`, message: `“${doc.name || doc.title || doc.from || doc.slug}” will be permanently deleted.` }))) return;
    try {
      await api.del(`${endpoint}/${doc._id}`);
      toast(`${itemLabel[0].toUpperCase()}${itemLabel.slice(1)} deleted`);
      list.reload();
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  const quickToggle = async (doc, field, value) => {
    list.setData((d) => d.map((r) => (r._id === doc._id ? { ...r, [field]: value } : r)));
    try {
      await api.patch(`${endpoint}/${doc._id}`, { [field]: value });
    } catch (e) {
      toast(e.message, 'error');
      list.reload();
    }
  };

  const cols = [
    ...columns.map((c) => ({ ...c, render: c.render ? (r) => c.render(r, { toggle: quickToggle }) : undefined })),
    {
      key: '_actions',
      label: '',
      className: 'text-right whitespace-nowrap',
      render: (r) => (
        <div className="flex justify-end gap-1">
          <Button size="sm" variant="ghost" onClick={() => openEdit(r)} aria-label="Edit"><Pencil size={14} /></Button>
          <Button size="sm" variant="danger-ghost" onClick={() => remove(r)} aria-label="Delete"><Trash2 size={14} /></Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader title={title} description={description} actions={<Button onClick={openNew}><Plus size={15} /> Add {itemLabel}</Button>} />
      <Card bodyClass="">
        {(searchable || extraFilters) && (
          <div className="flex flex-wrap gap-2 border-b border-line p-4">
            {searchable && <Input className="!w-full sm:!w-72" placeholder="Search…" value={list.params.q || ''} onChange={(e) => list.setParams({ q: e.target.value })} />}
            {extraFilters?.(list)}
          </div>
        )}
        <Table
          columns={cols}
          rows={list.data}
          loading={list.loading}
          empty={<Empty title={`No ${itemLabel}s yet`} action={<Button onClick={openNew}><Plus size={15} /> Add {itemLabel}</Button>} />}
        />
        <Pager meta={list.meta} onPage={list.setPage} />
      </Card>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        size={modalSize}
        title={editing === 'new' ? `Add ${itemLabel}` : `Edit ${itemLabel}`}
        footer={
          <>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={save} loading={saving}>Save</Button>
          </>
        }
      >
        {editing && renderForm(form)}
      </Modal>
      {toggleField && null}
    </>
  );
}
