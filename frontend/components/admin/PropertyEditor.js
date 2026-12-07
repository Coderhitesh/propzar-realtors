'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ExternalLink, Save } from 'lucide-react';
import api from '@/services/adminApi';
import { useForm, useSaver, useUnsavedWarning } from '@/hooks/useAdmin';
import { Button, Card, Field, Input, Select, Textarea, Toggle, Tabs, Spinner, PageHeader } from './ui';
import { GalleryField } from './MediaPicker';
import RichTextEditor from './RichTextEditor';
import { TagInput, Repeater, SeoFields, StringList } from './fields';
import { STATUS_LABELS } from '@/lib/config';
import { formatINR, priceLabel } from '@/lib/format';

const AMENITIES = [
  'Clubhouse', 'Swimming pool', 'Gymnasium', 'Power backup', '24x7 security', 'CCTV surveillance', 'Covered parking', 'Lift',
  'Children’s play area', 'Landscaped gardens', 'Jogging track', 'Community hall', 'Gated community', 'Intercom', 'Rainwater harvesting',
  'Sports courts', 'Indoor games', 'Visitor parking', 'Shopping complex', 'Wi-Fi connectivity',
];
const CONFIGS = ['1 BHK', '2 BHK', '2.5 BHK', '3 BHK', '3.5 BHK', '4 BHK', '5 BHK', 'Studio', 'Penthouse', 'Plot', 'Shop', 'Office', 'SCO'];

const EMPTY = {
  title: '',
  slug: '',
  projectName: '',
  developer: '',
  segment: 'residential',
  projectType: '',
  category: '',
  location: '',
  locality: '',
  address: '',
  shortDescription: '',
  description: '',
  price: { min: '', max: '', display: '', onRequest: false },
  configurations: [],
  area: { min: '', max: '', unit: 'sq.ft.' },
  specifications: [],
  amenities: [],
  highlights: [],
  priceList: [],
  banks: [],
  images: [],
  floorPlans: [],
  brochureUrl: '',
  videoUrl: '',
  projectDetails: { reraNumber: '', totalLandArea: '', towers: '', units: '', launchDate: '', possession: '' },
  locationInfo: '',
  nearby: [],
  mapEmbedUrl: '',
  geo: { lat: '', lng: '' },
  status: 'available',
  isLuxury: false,
  featured: false,
  published: false,
  sortOrder: 0,
  seo: {},
};

const fromDoc = (d) => ({
  ...EMPTY,
  ...d,
  category: d.category?._id || d.category || '',
  location: d.location?._id || d.location || '',
  price: { ...EMPTY.price, ...(d.price || {}) },
  area: { ...EMPTY.area, ...(d.area || {}) },
  projectDetails: { ...EMPTY.projectDetails, ...(d.projectDetails || {}) },
  geo: { ...EMPTY.geo, ...(d.geo || {}) },
  seo: d.seo || {},
});

const strip = (v) => {
  const out = structuredClone(v);
  ['_id', 'createdAt', 'updatedAt', 'createdBy', 'updatedBy', 'views', 'coverImage'].forEach((k) => delete out[k]);
  out.floorPlans = (out.floorPlans || []).filter((f) => f.url);
  out.specifications = (out.specifications || []).filter((s) => s.label && s.value);
  out.nearby = (out.nearby || []).filter((n) => n.name);
  out.priceList = (out.priceList || []).filter((r) => r.type);
  out.highlights = (out.highlights || []).filter(Boolean);
  return out;
};

export default function PropertyEditor({ id }) {
  const isNew = !id;
  const router = useRouter();
  const form = useForm(EMPTY);
  const { values: v, set, bind, errors, setErrors } = form;
  const { saving, run } = useSaver();
  const [tab, setTab] = useState('basic');
  const [loading, setLoading] = useState(!isNew);
  const [opts, setOpts] = useState({ categories: [], locations: [] });
  useUnsavedWarning(form.dirty);

  useEffect(() => {
    Promise.all([api.get('/admin/categories?limit=200'), api.get('/admin/locations?limit=200')]).then(([c, l]) =>
      setOpts({ categories: c.data, locations: l.data })
    );
  }, []);

  useEffect(() => {
    if (isNew) return;
    api
      .get(`/admin/properties/${id}`)
      .then((j) => form.setValues(fromDoc(j.data)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const save = async (publish) => {
    const body = strip({ ...v, ...(publish !== undefined ? { published: publish } : {}) });
    const res = await run(() => (isNew ? api.post('/admin/properties', body) : api.put(`/admin/properties/${id}`, body)), {
      setErrors,
      success: isNew ? 'Property created' : 'Property saved',
    });
    if (res) {
      form.setValues(fromDoc(res.data));
      if (isNew) router.replace(`/admin/properties/${res.data._id}`);
    } else {
      // jump to the tab containing the first error
      setTimeout(() => {
        const keys = Object.keys(form.errors || {});
        if (keys.some((k) => k.startsWith('seo'))) setTab('seo');
      });
    }
  };

  if (loading) return <Spinner />;
  const cats = opts.categories.filter((c) => c.segment === 'both' || c.segment === v.segment);
  const err = (k) => errors[k];

  return (
    <>
      <PageHeader
        back={
          <Link href="/admin/properties" className="mb-2 inline-flex items-center gap-1 text-[12.5px] text-ink-500 hover:text-ink-900">
            <ArrowLeft size={13} /> All properties
          </Link>
        }
        title={isNew ? 'Add property' : v.title || 'Edit property'}
        description={!isNew && (v.published ? 'Published · visible on the website' : 'Draft · not visible on the website')}
        actions={
          <>
            {!isNew && v.published && (
              <a href={`/properties/${v.slug}`} target="_blank" rel="noopener noreferrer">
                <Button variant="outline"><ExternalLink size={14} /> View</Button>
              </a>
            )}
            <Button variant="outline" onClick={() => save(false)} loading={saving}>
              <Save size={14} /> Save draft
            </Button>
            <Button onClick={() => save(true)} loading={saving}>{v.published ? 'Update' : 'Publish'}</Button>
          </>
        }
      />

      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'basic', label: 'Basic info' },
          { key: 'pricing', label: 'Pricing & specs' },
          { key: 'media', label: `Images (${v.images.length})` },
          { key: 'details', label: 'Amenities & project' },
          { key: 'location', label: 'Location' },
          { key: 'seo', label: 'SEO' },
        ]}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          {tab === 'basic' && (
            <Card title="Listing details">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Property title" required error={err('title')} className="sm:col-span-2">
                  <Input {...bind('title')} placeholder="e.g. 3 BHK Apartments in Sector 37D, Gurugram" />
                </Field>
                <Field label="Project name" error={err('projectName')}><Input {...bind('projectName')} /></Field>
                <Field label="Developer" error={err('developer')}><Input {...bind('developer')} /></Field>
                <Field label="Category" required>
                  <Select value={v.segment} onChange={(e) => set('segment', e.target.value)} options={[{ value: 'residential', label: 'Residential' }, { value: 'commercial', label: 'Commercial' }]} />
                </Field>
                <Field label="Project category" hint="Decides the Projects menu page this listing appears on">
                  <Select
                    placeholder="Not set"
                    value={v.projectType || ''}
                    onChange={(e) => set('projectType', e.target.value)}
                    options={[
                      { value: 'luxury', label: 'Luxury Projects' },
                      { value: 'affordable', label: 'Affordable Housing' },
                      { value: 'plots', label: 'Gated Plots' },
                      { value: 'builder-floors', label: 'Builder Floors' },
                      { value: 'commercial', label: 'Commercial Projects' },
                    ]}
                  />
                </Field>
                <Field label="Property type" error={err('category')}>
                  <Select placeholder="Select type" value={v.category} onChange={(e) => set('category', e.target.value)} options={cats.map((c) => ({ value: c._id, label: c.name }))} />
                </Field>
                <Field label="Location" error={err('location')}>
                  <Select placeholder="Select location" value={v.location} onChange={(e) => set('location', e.target.value)} options={opts.locations.map((l) => ({ value: l._id, label: l.name }))} />
                </Field>
                <Field label="Locality / sector" hint="e.g. Sector 36"><Input {...bind('locality')} /></Field>
                <Field label="Short description" hint="Shown on cards and as the meta description fallback" className="sm:col-span-2" error={err('shortDescription')}>
                  <Textarea rows={3} {...bind('shortDescription')} maxLength={400} />
                </Field>
                <Field label="Full description" className="sm:col-span-2">
                  <RichTextEditor value={v.description} onChange={(h) => set('description', h)} />
                </Field>
              </div>
            </Card>
          )}

          {tab === 'pricing' && (
            <>
              <Card title="Pricing" description="Only real prices provided by the developer/owner. Leave blank to hide price on the website.">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Starting price (₹)" hint={v.price.min ? formatINR(v.price.min) : 'Numeric, e.g. 12500000'} error={err('price.min')}>
                    <Input type="number" min="0" {...bind('price.min')} />
                  </Field>
                  <Field label="Maximum price (₹)" hint={v.price.max ? formatINR(v.price.max) : 'Optional'} error={err('price.max')}>
                    <Input type="number" min="0" {...bind('price.max')} />
                  </Field>
                  <Field label="Custom price label" hint="Overrides the automatic label, e.g. “₹1.2 Cr onwards*”" className="sm:col-span-2">
                    <Input {...bind('price.display')} />
                  </Field>
                  <div className="sm:col-span-2">
                    <Toggle checked={v.price.onRequest} onChange={(x) => set('price.onRequest', x)} label="Price on request" hint="Show “Price on request” when no price is entered" />
                  </div>
                  <p className="text-[12.5px] text-ink-500 sm:col-span-2">Website preview: <strong className="text-ink-800">{priceLabel(v.price) || '— (hidden)'}</strong></p>
                </div>
              </Card>
              <Card title="Configuration & size">
                <div className="grid gap-5 sm:grid-cols-3">
                  <Field label="Configurations" className="sm:col-span-3">
                    <TagInput value={v.configurations} onChange={(x) => set('configurations', x)} suggestions={CONFIGS} />
                  </Field>
                  <Field label="Area from"><Input type="number" min="0" {...bind('area.min')} /></Field>
                  <Field label="Area to"><Input type="number" min="0" {...bind('area.max')} /></Field>
                  <Field label="Unit">
                    <Select value={v.area.unit} onChange={(e) => set('area.unit', e.target.value)} options={['sq.ft.', 'sq.m.', 'sq.yd.', 'acres'].map((x) => ({ value: x, label: x }))} />
                  </Field>
                </div>
              </Card>
              <Card title="Specifications" description="Key facts shown in the specifications table">
                <Repeater
                  value={v.specifications}
                  onChange={(x) => set('specifications', x)}
                  addLabel="Add specification"
                  fields={[
                    { key: 'label', label: 'Label', placeholder: 'e.g. Flooring' },
                    { key: 'value', label: 'Value', placeholder: 'e.g. Vitrified tiles' },
                  ]}
                />
              </Card>
            </>
          )}

          {tab === 'media' && (
            <>
              <Card title="Image gallery" description="The first image is the cover. Add descriptive alt text for SEO.">
                <GalleryField value={v.images} onChange={(x) => set('images', x)} folder="properties" />
              </Card>
              <Card title="Floor plans">
                <GalleryField
                  value={v.floorPlans.map((f) => ({ url: f.url, alt: f.alt || f.title }))}
                  onChange={(x) => set('floorPlans', x.map((i) => ({ url: i.url, alt: i.alt, title: i.alt })))}
                  folder="floor-plans"
                />
                <p className="mt-2 text-[12px] text-ink-500">Alt text is used as the floor-plan caption (e.g. “3 BHK – 1,850 sq.ft.”).</p>
              </Card>
              <Card title="Brochure & video">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Brochure URL" hint="Link to a PDF (e.g. Google Drive)" error={err('brochureUrl')}><Input {...bind('brochureUrl')} /></Field>
                  <Field label="Video URL" hint="YouTube link (optional)" error={err('videoUrl')}><Input {...bind('videoUrl')} /></Field>
                </div>
              </Card>
            </>
          )}

          {tab === 'details' && (
            <>
              <Card title="Project highlights" description="Short selling points shown as a list on the property page.">
                <StringList value={v.highlights} onChange={(x) => set('highlights', x)} placeholder="e.g. 80% open green area" addLabel="Add highlight" />
              </Card>
              <Card title="Price & floor plan" description="Rows of the price table. Leave price empty to show “On Request”.">
                <Repeater
                  value={v.priceList}
                  onChange={(x) => set('priceList', x)}
                  addLabel="Add unit type"
                  empty={{ type: '', size: '', price: '' }}
                  fields={[
                    { key: 'type', label: 'Unit type (e.g. 3 BHK + Study)', span: 'third' },
                    { key: 'size', label: 'Size (e.g. 2,250 sq.ft.)', span: 'third' },
                    { key: 'price', label: 'Price (e.g. ₹2.45 Cr*)', span: 'third' },
                  ]}
                />
              </Card>
              <Card title="Loans approved by">
                <TagInput value={v.banks} onChange={(x) => set('banks', x)} suggestions={['SBI', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Punjab National Bank', 'Bank of Baroda', 'Kotak Mahindra Bank', 'IDBI', 'LIC Housing Finance', 'Yes Bank']} placeholder="Add bank" />
              </Card>
              <Card title="Amenities">
                <TagInput value={v.amenities} onChange={(x) => set('amenities', x)} suggestions={AMENITIES} placeholder="Add amenity" />
              </Card>
              <Card title="Project details" description="Enter RERA number only if officially registered — verify on haryanarera.gov.in.">
                <div className="grid gap-5 sm:grid-cols-3">
                  <Field label="RERA registration no."><Input {...bind('projectDetails.reraNumber')} /></Field>
                  <Field label="Total land area"><Input {...bind('projectDetails.totalLandArea')} placeholder="e.g. 10 acres" /></Field>
                  <Field label="Towers"><Input {...bind('projectDetails.towers')} /></Field>
                  <Field label="Units"><Input {...bind('projectDetails.units')} /></Field>
                  <Field label="Floors"><Input {...bind('projectDetails.floors')} placeholder="e.g. G+32" /></Field>
                  <Field label="Launch"><Input {...bind('projectDetails.launchDate')} placeholder="e.g. March 2025" /></Field>
                  <Field label="Possession"><Input {...bind('projectDetails.possession')} placeholder="e.g. Dec 2028" /></Field>
                </div>
              </Card>
            </>
          )}

          {tab === 'location' && (
            <Card title="Location information">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Address" className="sm:col-span-2"><Input {...bind('address')} /></Field>
                <Field label="About the location" className="sm:col-span-2">
                  <RichTextEditor value={v.locationInfo} onChange={(h) => set('locationInfo', h)} minHeight={160} placeholder="Connectivity, neighbourhood, nearby landmarks…" />
                </Field>
                <Field label="Nearby places" className="sm:col-span-2">
                  <Repeater
                    value={v.nearby}
                    onChange={(x) => set('nearby', x)}
                    addLabel="Add place"
                    fields={[
                      { key: 'name', label: 'Place', placeholder: 'e.g. Dwarka Expressway' },
                      { key: 'distance', label: 'Distance', placeholder: 'e.g. 5 min / 2 km' },
                    ]}
                  />
                </Field>
                <Field label="Google Maps embed" hint="Google Maps → Share → Embed a map → paste the iframe code or its src URL" className="sm:col-span-2">
                  <Textarea rows={2} {...bind('mapEmbedUrl')} />
                </Field>
                <Field label="Latitude"><Input type="number" step="any" {...bind('geo.lat')} /></Field>
                <Field label="Longitude"><Input type="number" step="any" {...bind('geo.lng')} /></Field>
              </div>
            </Card>
          )}

          {tab === 'seo' && (
            <Card title="Search engine optimisation">
              <Field label="URL slug" hint="Auto-generated from title and location if left empty" error={err('slug')} className="mb-5">
                <div className="flex items-center rounded-sm border border-line bg-pearl pl-3 text-[13px] text-ink-500">
                  /properties/
                  <Input className="!rounded-none !border-0 !border-l" {...bind('slug')} placeholder="auto" />
                </div>
              </Field>
              <SeoFields
                value={v.seo}
                onChange={(x) => set('seo', x)}
                errors={errors}
                path={`/properties/${v.slug || '…'}`}
                fallbackTitle={v.title}
                fallbackDescription={v.shortDescription}
              />
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card title="Visibility">
            <div className="space-y-4">
              <Toggle checked={v.published} onChange={(x) => set('published', x)} label="Published" hint="Visible on the website" />
              <Toggle checked={v.featured} onChange={(x) => set('featured', x)} label="Featured" hint="Shown on the homepage" />
              <Toggle checked={v.isLuxury} onChange={(x) => set('isLuxury', x)} label="Luxury property" hint="Appears under Luxury" />
              <Field label="Availability status">
                <Select value={v.status} onChange={(e) => set('status', e.target.value)} options={Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }))} />
              </Field>
              <Field label="Sort priority" hint="Higher numbers appear first">
                <Input type="number" {...bind('sortOrder')} />
              </Field>
            </div>
          </Card>
          {Object.keys(errors).filter((k) => errors[k]).length > 0 && (
            <Card title="Please fix">
              <ul className="space-y-1 text-[12.5px] text-red-700">
                {Object.entries(errors)
                  .filter(([, m]) => m)
                  .map(([k, m]) => (
                    <li key={k}>
                      <strong>{k}</strong>: {m}
                    </li>
                  ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
