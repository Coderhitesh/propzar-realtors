'use client';

import { useRef, useState } from 'react';
import { ImagePlus, Upload, X, ArrowLeft, ArrowRight, Check, Trash2 } from 'lucide-react';
import api from '@/services/adminApi';
import { useList } from '@/hooks/useAdmin';
import { Button, Input, Modal, Spinner, Empty, Pager, useUi } from './ui';
import { mediaUrl, cx } from '@/lib/format';

const toImage = (m) => ({ url: m.url, alt: m.alt || '', width: m.width, height: m.height });

/** Media library dialog – upload new images or pick existing ones */
export function MediaLibrary({ open, onClose, onSelect, multiple = false, folder = 'general' }) {
  const list = useList('/admin/media', { limit: 40 });
  const [selected, setSelected] = useState([]);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);
  const { toast } = useUi();

  const upload = async (files) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const { data } = await api.upload(files, { folder });
      toast(`${data.length} image(s) uploaded`);
      await list.reload();
      setSelected((s) => (multiple ? [...s, ...data] : [data[0]]));
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const toggle = (m) =>
    setSelected((s) => {
      const has = s.some((x) => x._id === m._id);
      if (!multiple) return has ? [] : [m];
      return has ? s.filter((x) => x._id !== m._id) : [...s, m];
    });

  const done = () => {
    onSelect(multiple ? selected.map(toImage) : selected[0] ? toImage(selected[0]) : null);
    setSelected([]);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title="Media library"
      footer={
        <>
          <span className="mr-auto self-center text-[13px] text-ink-500">{selected.length} selected</span>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={done} disabled={!selected.length}>Use {multiple ? 'images' : 'image'}</Button>
        </>
      }
    >
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="hidden" onChange={(e) => upload(e.target.files)} />
        <Button onClick={() => fileRef.current?.click()} loading={uploading}>
          <Upload size={15} /> Upload images
        </Button>
        <Input className="!w-64" placeholder="Search by name or alt text" value={list.params.q || ''} onChange={(e) => list.setParams({ q: e.target.value })} />
        <p className="text-[12px] text-ink-500">JPG, PNG, WEBP or AVIF up to 8 MB · auto-converted to WebP</p>
      </div>
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          upload(e.dataTransfer.files);
        }}
        className="min-h-[300px] rounded-sm border border-dashed border-line p-3"
      >
        {list.loading ? (
          <Spinner />
        ) : !list.data.length ? (
          <Empty title="No images yet" text="Upload or drag & drop images here." />
        ) : (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {list.data.map((m) => {
              const on = selected.some((x) => x._id === m._id);
              return (
                <button
                  key={m._id}
                  type="button"
                  onClick={() => toggle(m)}
                  className={cx('group relative aspect-square overflow-hidden rounded-sm bg-pearl ring-2 ring-offset-2', on ? 'ring-wine-700' : 'ring-transparent')}
                  title={m.originalName}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={mediaUrl(m.url)} alt={m.alt} loading="lazy" className="h-full w-full object-cover" />
                  {on && (
                    <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-wine-700 text-white">
                      <Check size={14} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
      <Pager meta={list.meta} onPage={list.setPage} />
    </Modal>
  );
}

/** Single image field */
export function ImageField({ value, onChange, folder, aspect = 'aspect-video', label = 'Choose image' }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      {value?.url ? (
        <div className="space-y-2">
          <div className={cx('group relative overflow-hidden rounded-sm border border-line bg-pearl', aspect)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mediaUrl(value.url)} alt={value.alt || ''} className="h-full w-full object-cover" />
            <div className="absolute right-2 top-2 flex gap-1 opacity-0 transition group-hover:opacity-100">
              <Button size="sm" variant="outline" onClick={() => setOpen(true)}>Replace</Button>
              <Button size="sm" variant="danger" onClick={() => onChange(null)} aria-label="Remove image"><X size={14} /></Button>
            </div>
          </div>
          <Input placeholder="Alt text (describe the image for SEO & accessibility)" value={value.alt || ''} onChange={(e) => onChange({ ...value, alt: e.target.value })} />
        </div>
      ) : (
        <button type="button" onClick={() => setOpen(true)} className={cx('flex w-full flex-col items-center justify-center gap-2 rounded-sm border border-dashed border-ink-300 bg-ivory text-[13px] text-ink-500 hover:border-wine-600 hover:text-wine-700', aspect)}>
          <ImagePlus size={24} /> {label}
        </button>
      )}
      <MediaLibrary open={open} onClose={() => setOpen(false)} onSelect={(img) => img && onChange(img)} folder={folder} />
    </div>
  );
}

/** Ordered gallery with alt text and reordering */
export function GalleryField({ value = [], onChange, folder = 'properties' }) {
  const [open, setOpen] = useState(false);
  const move = (i, d) => {
    const next = [...value];
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {value.map((img, i) => (
          <div key={img.url + i} className="rounded-sm border border-line bg-white p-2">
            <div className="relative aspect-[4/3] overflow-hidden bg-pearl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={mediaUrl(img.url)} alt={img.alt} className="h-full w-full object-cover" />
              {i === 0 && <span className="absolute left-1.5 top-1.5 rounded-sm bg-wine-700 px-1.5 py-0.5 text-[10px] font-semibold text-white">COVER</span>}
            </div>
            <Input
              className="mt-2 !py-1.5 !text-[12px]"
              placeholder="Alt text"
              value={img.alt || ''}
              onChange={(e) => onChange(value.map((x, k) => (k === i ? { ...x, alt: e.target.value } : x)))}
            />
            <div className="mt-1.5 flex justify-between">
              <div className="flex">
                <Button size="sm" variant="ghost" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move left"><ArrowLeft size={13} /></Button>
                <Button size="sm" variant="ghost" onClick={() => move(i, 1)} disabled={i === value.length - 1} aria-label="Move right"><ArrowRight size={13} /></Button>
              </div>
              <Button size="sm" variant="danger-ghost" onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label="Remove"><Trash2 size={13} /></Button>
            </div>
          </div>
        ))}
        <button type="button" onClick={() => setOpen(true)} className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-sm border border-dashed border-ink-300 bg-ivory text-[13px] text-ink-500 hover:border-wine-600 hover:text-wine-700">
          <ImagePlus size={22} /> Add images
        </button>
      </div>
      <MediaLibrary open={open} onClose={() => setOpen(false)} multiple folder={folder} onSelect={(imgs) => imgs?.length && onChange([...value, ...imgs])} />
    </div>
  );
}
