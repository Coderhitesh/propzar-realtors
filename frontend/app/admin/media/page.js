'use client';

import { useRef, useState } from 'react';
import { Upload, Trash2, Copy } from 'lucide-react';
import api from '@/services/adminApi';
import { useList } from '@/hooks/useAdmin';
import { RequirePerm } from '@/components/admin/AdminShell';
import { Button, Card, Input, Modal, PageHeader, Pager, Spinner, Empty, Field, useUi } from '@/components/admin/ui';
import { mediaUrl } from '@/lib/format';

export default function MediaAdmin() {
  return (
    <RequirePerm perm="media">
      <Media />
    </RequirePerm>
  );
}

function Media() {
  const list = useList('/admin/media', { limit: 48 });
  const [uploading, setUploading] = useState(false);
  const [sel, setSel] = useState(null);
  const [alt, setAlt] = useState('');
  const ref = useRef(null);
  const { toast, confirm } = useUi();

  const upload = async (files) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const { message } = await api.upload(files, { folder: 'library' });
      toast(message);
      list.reload();
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setUploading(false);
      if (ref.current) ref.current.value = '';
    }
  };

  const saveAlt = async () => {
    await api.patch(`/admin/media/${sel._id}`, { alt });
    toast('Alt text saved');
    setSel(null);
    list.reload();
  };

  const remove = async () => {
    if (!(await confirm({ title: 'Delete image?', message: 'Pages using this image will show a broken image. This cannot be undone.' }))) return;
    await api.del(`/admin/media/${sel._id}`);
    toast('Image deleted');
    setSel(null);
    list.reload();
  };

  return (
    <>
      <PageHeader
        title="Media library"
        description="Images are validated, resized to max 2400px and converted to WebP automatically."
        actions={
          <>
            <input ref={ref} type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(e) => upload(e.target.files)} />
            <Button onClick={() => ref.current?.click()} loading={uploading}><Upload size={15} /> Upload</Button>
          </>
        }
      />
      <Card bodyClass="">
        <div className="border-b border-line p-4">
          <Input className="!w-full sm:!w-72" placeholder="Search…" value={list.params.q || ''} onChange={(e) => list.setParams({ q: e.target.value })} />
        </div>
        <div
          className="p-4"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            upload(e.dataTransfer.files);
          }}
        >
          {list.loading ? (
            <Spinner />
          ) : !list.data.length ? (
            <Empty title="No images" text="Upload or drag & drop images here." />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
              {list.data.map((m) => (
                <button key={m._id} type="button" onClick={() => { setSel(m); setAlt(m.alt || ''); }} className="group overflow-hidden rounded-sm border border-line bg-white text-left">
                  <div className="aspect-square bg-pearl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={mediaUrl(m.url)} alt={m.alt} loading="lazy" className="h-full w-full object-cover transition group-hover:opacity-90" />
                  </div>
                  <p className="truncate px-2 py-1.5 text-[11px] text-ink-500">{m.originalName}</p>
                </button>
              ))}
            </div>
          )}
        </div>
        <Pager meta={list.meta} onPage={list.setPage} />
      </Card>

      <Modal
        open={!!sel}
        onClose={() => setSel(null)}
        title="Image details"
        size="lg"
        footer={
          <>
            <Button variant="danger-ghost" className="mr-auto" onClick={remove}><Trash2 size={14} /> Delete</Button>
            <Button variant="outline" onClick={() => setSel(null)}>Close</Button>
            <Button onClick={saveAlt}>Save</Button>
          </>
        }
      >
        {sel && (
          <div className="grid gap-5 sm:grid-cols-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mediaUrl(sel.url)} alt={sel.alt} className="w-full rounded-sm bg-pearl object-contain" />
            <div className="space-y-4 text-[13px]">
              <Field label="Alt text"><Input value={alt} onChange={(e) => setAlt(e.target.value)} /></Field>
              <Field label="URL">
                <div className="flex gap-2">
                  <Input readOnly value={mediaUrl(sel.url)} />
                  <Button variant="outline" onClick={() => { navigator.clipboard.writeText(mediaUrl(sel.url)); toast('Copied'); }} aria-label="Copy URL"><Copy size={14} /></Button>
                </div>
              </Field>
              <p className="text-ink-500">{sel.width}×{sel.height}px · {(sel.size / 1024).toFixed(0)} KB · {sel.folder}</p>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
