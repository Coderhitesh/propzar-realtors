'use client';

import { useEffect, useState } from 'react';
import api from '@/services/adminApi';
import { useForm, useSaver, useUnsavedWarning } from '@/hooks/useAdmin';
import { RequirePerm } from '@/components/admin/AdminShell';
import { Button, Card, Field, Input, Select, Textarea, Toggle, Tabs, Spinner, PageHeader } from '@/components/admin/ui';
import { ImageField } from '@/components/admin/MediaPicker';
import RichTextEditor from '@/components/admin/RichTextEditor';
import { Repeater } from '@/components/admin/fields';
import { ArrowUp, ArrowDown, Trash2, Plus } from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function ContentAdmin() {
  return (
    <RequirePerm perm="settings">
      <Content />
    </RequirePerm>
  );
}

function Content() {
  const form = useForm(null);
  const { values: v, set, bind, errors, setErrors } = form;
  const { saving, run } = useSaver();
  const [tab, setTab] = useState('general');
  useUnsavedWarning(form.dirty);

  useEffect(() => {
    api.get('/admin/settings/website').then((j) => {
      const d = j.data;
      d.businessHours = d.businessHours || { mode: 'hidden', schedule: [] };
      if (!d.businessHours.schedule?.length) d.businessHours.schedule = DAYS.map((day) => ({ day, open: '09:00', close: '17:00', closed: day === 'Sunday' }));
      d.contact = { geo: {}, ...(d.contact || {}) };
      form.setValues(d);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = async () => {
    const body = structuredClone(v);
    ['_id', 'key', 'createdAt', 'updatedAt'].forEach((k) => delete body[k]);
    const res = await run(() => api.put('/admin/settings/website', body), { setErrors });
    if (res) form.setValues({ ...res.data, contact: { geo: {}, ...res.data.contact } });
  };

  if (!v) return <Spinner />;

  return (
    <>
      <PageHeader title="Website content" description="Edit text, images and business details shown across the website." actions={<Button onClick={save} loading={saving}>Save changes</Button>} />
      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'general', label: 'Branding' },
          { key: 'contact', label: 'Contact & hours' },
          { key: 'hero', label: 'Homepage' },
          { key: 'about', label: 'About' },
          { key: 'sections', label: 'Why us · Process · Services' },
          { key: 'company', label: 'Company pages' },
          { key: 'cta', label: 'CTA & footer' },
          { key: 'legal', label: 'Legal pages' },
          { key: 'social', label: 'Social & analytics' },
        ]}
      />
      {Object.values(errors).some(Boolean) && (
        <div className="mb-4 rounded-sm border border-red-200 bg-red-50 p-3 text-[13px] text-red-800">
          {Object.entries(errors).filter(([, m]) => m).map(([k, m]) => <div key={k}><strong>{k}</strong>: {m}</div>)}
        </div>
      )}

      {tab === 'general' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Brand">
            <div className="space-y-4">
              <Field label="Business name"><Input {...bind('siteName')} /></Field>
              <Field label="Tagline"><Input {...bind('tagline')} /></Field>
              <Field label="Established year"><Input type="number" {...bind('establishedYear')} /></Field>
            </div>
          </Card>
          <Card title="Logos" description="Upload the official Propzar logo (PNG/WebP with transparent background).">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Logo (for light backgrounds)"><ImageField value={v.logo} onChange={(x) => set('logo', x)} folder="branding" aspect="aspect-[3/1]" label="Upload logo" /></Field>
              <Field label="Logo (white, for dark backgrounds)"><div className="rounded-sm bg-wine-900 p-2"><ImageField value={v.logoLight} onChange={(x) => set('logoLight', x)} folder="branding" aspect="aspect-[3/1]" label="Upload white logo" /></div></Field>
            </div>
          </Card>
        </div>
      )}

      {tab === 'contact' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Contact details (NAP)" description="Keep identical to your Google Business Profile for local SEO.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Contact person"><Input {...bind('contact.person')} /></Field>
              <Field label="Phone"><Input {...bind('contact.phone')} /></Field>
              <Field label="WhatsApp number" hint="Digits with country code, e.g. 917027995005" error={errors['contact.whatsapp']}><Input {...bind('contact.whatsapp')} /></Field>
              <Field label="Email" error={errors['contact.email']}><Input {...bind('contact.email')} /></Field>
              <Field label="WhatsApp pre-filled message" className="sm:col-span-2"><Input {...bind('contact.whatsappMessage')} /></Field>
              <Field label="Full address (display)" className="sm:col-span-2"><Textarea rows={2} {...bind('contact.address')} /></Field>
              <Field label="Street address (schema)" className="sm:col-span-2"><Input {...bind('contact.streetAddress')} /></Field>
              <Field label="Locality"><Input {...bind('contact.locality')} /></Field>
              <Field label="City"><Input {...bind('contact.city')} /></Field>
              <Field label="State"><Input {...bind('contact.region')} /></Field>
              <Field label="PIN code"><Input {...bind('contact.postalCode')} /></Field>
            </div>
          </Card>
          <div className="space-y-6">
            <Card title="Maps & Google profile">
              <div className="space-y-4">
                <Field label="Google Maps embed" hint="Maps → Share → Embed a map → paste the iframe or its src"><Textarea rows={3} {...bind('contact.mapEmbedUrl')} /></Field>
                <Field label="Get directions link" error={errors['contact.directionsUrl']}><Input {...bind('contact.directionsUrl')} /></Field>
                <Field label="Google Business Profile URL" error={errors['contact.googleBusinessUrl']}><Input {...bind('contact.googleBusinessUrl')} /></Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Latitude" hint="From Google Maps (right-click → coordinates)"><Input type="number" step="any" {...bind('contact.geo.lat')} /></Field>
                  <Field label="Longitude"><Input type="number" step="any" {...bind('contact.geo.lng')} /></Field>
                </div>
              </div>
            </Card>
            <Card title="Business hours" description="Hours stay hidden until you confirm them.">
              <div className="space-y-4">
                <Field label="Display">
                  <Select
                    value={v.businessHours.mode}
                    onChange={(e) => set('businessHours.mode', e.target.value)}
                    options={[{ value: 'hidden', label: 'Hidden (show note only)' }, { value: '24x7', label: 'Open 24×7' }, { value: 'schedule', label: 'Weekly schedule' }]}
                  />
                </Field>
                {v.businessHours.mode === 'schedule' && (
                  <div className="space-y-2">
                    {v.businessHours.schedule.map((d, i) => (
                      <div key={d.day} className="grid grid-cols-[100px_1fr_1fr_auto] items-center gap-2 text-[13px]">
                        <span>{d.day}</span>
                        <Input type="time" disabled={d.closed} value={d.open || ''} onChange={(e) => set('businessHours.schedule', v.businessHours.schedule.map((x, j) => (j === i ? { ...x, open: e.target.value } : x)))} />
                        <Input type="time" disabled={d.closed} value={d.close || ''} onChange={(e) => set('businessHours.schedule', v.businessHours.schedule.map((x, j) => (j === i ? { ...x, close: e.target.value } : x)))} />
                        <label className="flex items-center gap-1.5 text-[12px]"><input type="checkbox" checked={!!d.closed} onChange={(e) => set('businessHours.schedule', v.businessHours.schedule.map((x, j) => (j === i ? { ...x, closed: e.target.checked } : x)))} /> Closed</label>
                      </div>
                    ))}
                  </div>
                )}
                <Field label="Note"><Input {...bind('businessHours.note')} placeholder="e.g. Site visits by appointment" /></Field>
              </div>
            </Card>
          </div>
        </div>
      )}

      {tab === 'hero' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card
            title="Hero slider"
            description="Each slide: a licensed landscape photo (min. 2000px wide) + its own text. The first slide's heading is the page H1 – keep your main keyword (e.g. “Gurugram”) in it for SEO."
            className="lg:col-span-2"
          >
            <HeroSlidesEditor value={v.hero?.slides || []} onChange={(x) => set('hero.slides', x)} />
            <div className="mt-5 grid gap-4 border-t border-line pt-5 sm:grid-cols-3">
              <Field label="Autoplay (seconds)"><Input type="number" min="3" max="20" {...bind('hero.autoplaySeconds')} /></Field>
              <Field label="Secondary button label" hint="Opens the enquiry form"><Input {...bind('hero.secondaryCta.label')} /></Field>
            </div>
          </Card>
          <Card title="Homepage section headings" className="lg:col-span-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Featured properties heading"><Input {...bind('homepage.featuredHeading')} /></Field>
              <Field label="Featured intro"><Input {...bind('homepage.featuredIntro')} /></Field>
              <Field label="Categories heading"><Input {...bind('homepage.categoriesHeading')} /></Field>
              <Field label="Locations heading"><Input {...bind('homepage.locationsHeading')} /></Field>
              <Field label="Testimonials heading"><Input {...bind('homepage.testimonialsHeading')} /></Field>
              <Field label="Insights heading"><Input {...bind('homepage.insightsHeading')} /></Field>
              <Toggle checked={v.homepage?.showTestimonials !== false} onChange={(x) => set('homepage.showTestimonials', x)} label="Show testimonials section" hint="Only appears when published testimonials exist" />
              <Toggle checked={v.homepage?.showInsights !== false} onChange={(x) => set('homepage.showInsights', x)} label="Show blog insights section" />
            </div>
          </Card>
        </div>
      )}

      {tab === 'about' && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <Card title="About content">
            <div className="space-y-4">
              <Field label="Eyebrow"><Input {...bind('about.eyebrow')} /></Field>
              <Field label="Heading"><Input {...bind('about.heading')} /></Field>
              <Field label="Introduction"><Textarea rows={3} {...bind('about.intro')} /></Field>
              <Field label="Body"><RichTextEditor value={v.about?.body || ''} onChange={(h) => set('about.body', h)} minHeight={180} /></Field>
              <Field label="Philosophy"><Textarea rows={2} {...bind('about.philosophy')} /></Field>
              <Field label="Mission"><Textarea rows={2} {...bind('about.mission')} /></Field>
              <Field label="Vision"><Textarea rows={2} {...bind('about.vision')} /></Field>
              <Field label="Values"><Repeater value={v.about?.values} onChange={(x) => set('about.values', x)} addLabel="Add value" fields={[{ key: 'title', label: 'Title' }, { key: 'text', label: 'Text' }]} /></Field>
              <Field label="Journey / milestones"><Repeater value={v.about?.journey} onChange={(x) => set('about.journey', x)} addLabel="Add milestone" fields={[{ key: 'year', label: 'Year', span: 'third' }, { key: 'title', label: 'Title', span: 'third' }, { key: 'text', label: 'Text', span: 'third' }]} /></Field>
            </div>
          </Card>
          <Card title="About image"><ImageField value={v.about?.image} onChange={(x) => set('about.image', x)} folder="about" aspect="aspect-[4/5]" /></Card>
        </div>
      )}

      {tab === 'sections' && (
        <div className="space-y-6">
          <Card title="Why choose Propzar" description="Avoid unverifiable claims (guaranteed returns, legal verification, approvals).">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Heading"><Input {...bind('whyChoose.heading')} /></Field>
              <Field label="Intro"><Input {...bind('whyChoose.intro')} /></Field>
              <div className="sm:col-span-2"><Repeater value={v.whyChoose?.items} onChange={(x) => set('whyChoose.items', x)} addLabel="Add reason" fields={[{ key: 'title', label: 'Title' }, { key: 'text', label: 'Text' }]} /></div>
            </div>
          </Card>
          <Card title="How we help (process)">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Heading"><Input {...bind('process.heading')} /></Field>
              <Field label="Intro"><Input {...bind('process.intro')} /></Field>
              <div className="sm:col-span-2"><Repeater value={v.process?.steps} onChange={(x) => set('process.steps', x)} addLabel="Add step" fields={[{ key: 'title', label: 'Title' }, { key: 'text', label: 'Text' }]} /></div>
            </div>
          </Card>
          <Card title="Services page">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Heading"><Input {...bind('services.heading')} /></Field>
              <Field label="Intro"><Input {...bind('services.intro')} /></Field>
              <div className="space-y-3 sm:col-span-2">
                {(v.services?.items || []).map((s, i) => (
                  <div key={i} className="rounded-sm border border-line bg-ivory p-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input placeholder="Service title" value={s.title || ''} onChange={(e) => set('services.items', v.services.items.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
                      <Input placeholder="Bullet points (separate with |)" value={(s.points || []).join(' | ')} onChange={(e) => set('services.items', v.services.items.map((x, j) => (j === i ? { ...x, points: e.target.value.split('|').map((p) => p.trim()).filter(Boolean) } : x)))} />
                      <Textarea rows={2} className="sm:col-span-2" placeholder="Summary" value={s.summary || ''} onChange={(e) => set('services.items', v.services.items.map((x, j) => (j === i ? { ...x, summary: e.target.value } : x)))} />
                    </div>
                    <div className="mt-2 text-right"><Button size="sm" variant="danger-ghost" onClick={() => set('services.items', v.services.items.filter((_, j) => j !== i))}>Remove</Button></div>
                  </div>
                ))}
                <Button size="sm" variant="outline" onClick={() => set('services.items', [...(v.services?.items || []), { title: '', summary: '', points: [] }])}>Add service</Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {tab === 'company' && (
        <div className="space-y-6">
          <Card title="Company registration" description="Only enter numbers that have actually been issued. Shown in the footer and homepage trust block.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="RERA registration no."><Input {...bind('company.reraNumber')} placeholder="e.g. RC/HARERA/GGM/…" /></Field>
              <Field label="Label" hint="Shown before the number"><Input {...bind('company.reraLabel')} placeholder="HRERA Agent Reg. No." /></Field>
              <Field label="Registered company name"><Input {...bind('company.registeredName')} /></Field>
              <Field label="GSTIN"><Input {...bind('company.gstin')} /></Field>
            </div>
          </Card>
          <Card title="Homepage service highlights" description="5 short items below the hero. Leave empty to use the defaults.">
            <Repeater value={v.highlights} onChange={(x) => set('highlights', x)} max={5} addLabel="Add highlight" fields={[{ key: 'title', label: 'Title' }, { key: 'text', label: 'Text' }]} />
          </Card>
          <Card title="What makes us different" description="Homepage dark section. Leave empty to use the defaults.">
            <Repeater value={v.differentiators} onChange={(x) => set('differentiators', x)} max={8} addLabel="Add point" fields={[{ key: 'title', label: 'Title' }, { key: 'text', label: 'Text' }]} />
          </Card>
          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <Card title="Director’s message">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Name"><Input {...bind('director.name')} /></Field>
                <Field label="Designation"><Input {...bind('director.designation')} placeholder="Founder & Director" /></Field>
                <Field label="Page heading" className="sm:col-span-2"><Input {...bind('director.heading')} placeholder="Director’s *message*" /></Field>
                <div className="sm:col-span-2"><RichTextEditor value={v.director?.message || ''} onChange={(h) => set('director.message', h)} minHeight={220} /></div>
              </div>
            </Card>
            <Card title="Director photo"><ImageField value={v.director?.photo} onChange={(x) => set('director.photo', x)} folder="about" aspect="aspect-[4/5]" /></Card>
          </div>
          <Card title="Awards & recognition" description="Real awards / certificates only.">
            <div className="space-y-3">
              {(v.awards || []).map((a, i) => (
                <div key={i} className="grid gap-3 rounded-sm border border-line bg-ivory p-3 sm:grid-cols-[160px_1fr]">
                  <ImageField value={a.image} onChange={(x) => set('awards', v.awards.map((y, j) => (j === i ? { ...y, image: x } : y)))} folder="awards" aspect="aspect-[4/3]" />
                  <div className="grid content-start gap-3 sm:grid-cols-2">
                    <Input className="sm:col-span-2" placeholder="Award title" value={a.title || ''} onChange={(e) => set('awards', v.awards.map((y, j) => (j === i ? { ...y, title: e.target.value } : y)))} />
                    <Input placeholder="Year" value={a.year || ''} onChange={(e) => set('awards', v.awards.map((y, j) => (j === i ? { ...y, year: e.target.value } : y)))} />
                    <Input placeholder="Issued by" value={a.issuer || ''} onChange={(e) => set('awards', v.awards.map((y, j) => (j === i ? { ...y, issuer: e.target.value } : y)))} />
                    <div className="text-right sm:col-span-2"><Button size="sm" variant="danger-ghost" onClick={() => set('awards', v.awards.filter((_, j) => j !== i))}>Remove</Button></div>
                  </div>
                </div>
              ))}
              <Button size="sm" variant="outline" onClick={() => set('awards', [...(v.awards || []), { title: '', year: '', issuer: '' }])}>Add award</Button>
            </div>
          </Card>
          <Card title="Careers">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Intro" className="sm:col-span-2"><Textarea rows={2} {...bind('careers.intro')} /></Field>
              <Field label="Applications email" hint="Defaults to the contact email"><Input {...bind('careers.email')} /></Field>
              <div className="sm:col-span-2">
                <Repeater
                  value={v.careers?.openings}
                  onChange={(x) => set('careers.openings', x)}
                  addLabel="Add opening"
                  fields={[
                    { key: 'title', label: 'Job title' },
                    { key: 'location', label: 'Location' },
                    { key: 'type', label: 'Type (Full-time…)', span: 'third' },
                    { key: 'experience', label: 'Experience', span: 'third' },
                    { key: 'description', label: 'Description', type: 'textarea', span: 'full' },
                  ]}
                />
              </div>
            </div>
          </Card>
          <Card title="About South of Gurgaon" description="Homepage section + /south-of-gurgaon page. Leave stats empty to show live project counts.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Heading"><Input {...bind('region.heading')} /></Field>
              <Field label="Intro"><Textarea rows={3} {...bind('region.intro')} /></Field>
              <div className="sm:col-span-2"><Repeater value={v.region?.stats} onChange={(x) => set('region.stats', x)} max={6} addLabel="Add stat" fields={[{ key: 'value', label: 'Value (e.g. 25+)', span: 'third' }, { key: 'label', label: 'Label' }]} /></div>
              <div className="sm:col-span-2"><p className="mb-2 text-[13px] font-semibold">Page body (optional – replaces the default text)</p><RichTextEditor value={v.region?.body || ''} onChange={(h) => set('region.body', h)} minHeight={220} /></div>
            </div>
          </Card>
        </div>
      )}

      {tab === 'cta' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Call-to-action band">
            <div className="space-y-4">
              <Field label="Heading"><Input {...bind('cta.heading')} /></Field>
              <Field label="Text"><Textarea rows={2} {...bind('cta.text')} /></Field>
              <Field label="Primary button label"><Input {...bind('cta.primaryLabel')} /></Field>
              <Field label="Phone button prefix"><Input {...bind('cta.secondaryLabel')} /></Field>
            </div>
          </Card>
          <Card title="Footer">
            <div className="space-y-4">
              <Field label="Footer introduction"><Textarea rows={4} {...bind('footer.about')} /></Field>
              <Field label="Copyright line" hint="{year} is replaced automatically"><Input {...bind('footer.copyright')} /></Field>
              <Field label="Property disclaimer" hint="Shown in the footer and on property pages"><Textarea rows={4} {...bind('legal.disclaimer')} /></Field>
            </div>
          </Card>
        </div>
      )}

      {tab === 'legal' && (
        <div className="space-y-6">
          <Card title="Privacy Policy" description="Have your legal adviser review before publishing."><RichTextEditor value={v.legal?.privacyHtml || ''} onChange={(h) => set('legal.privacyHtml', h)} minHeight={320} /></Card>
          <Card title="Terms & Conditions"><RichTextEditor value={v.legal?.termsHtml || ''} onChange={(h) => set('legal.termsHtml', h)} minHeight={320} /></Card>
        </div>
      )}

      {tab === 'social' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Social media links">
            <div className="space-y-4">
              {['facebook', 'instagram', 'linkedin', 'youtube', 'x'].map((k) => (
                <Field key={k} label={k === 'x' ? 'X (Twitter)' : k[0].toUpperCase() + k.slice(1)} error={errors[`social.${k}`]}><Input {...bind(`social.${k}`)} placeholder="https://" /></Field>
              ))}
            </div>
          </Card>
          <Card title="Analytics & verification" description="Paste IDs only – scripts are added automatically.">
            <div className="space-y-4">
              <Field label="Google Analytics 4 Measurement ID" hint="G-XXXXXXXXXX" error={errors['analytics.gaMeasurementId']}><Input {...bind('analytics.gaMeasurementId')} /></Field>
              <Field label="Google Tag Manager ID" hint="GTM-XXXXXXX (optional)" error={errors['analytics.gtmId']}><Input {...bind('analytics.gtmId')} /></Field>
              <Field label="Google Search Console verification" hint="Content value of the HTML tag method"><Input {...bind('analytics.googleSiteVerification')} /></Field>
              <Field label="Bing Webmaster verification"><Input {...bind('analytics.bingSiteVerification')} /></Field>
            </div>
          </Card>
        </div>
      )}

      <div className="mt-6 flex justify-end"><Button onClick={save} loading={saving} size="lg">Save changes</Button></div>
    </>
  );
}

const EMPTY_SLIDE = { image: null, eyebrow: '', heading: '', highlight: '', description: '', ctaLabel: 'Explore properties', ctaHref: '/properties' };

function HeroSlidesEditor({ value, onChange }) {
  const upd = (i, k, x) => onChange(value.map((s, j) => (j === i ? { ...s, [k]: x } : s)));
  const move = (i, d) => {
    const n = [...value];
    const j = i + d;
    if (j < 0 || j >= n.length) return;
    [n[i], n[j]] = [n[j], n[i]];
    onChange(n);
  };
  return (
    <div className="space-y-4">
      {value.map((s, i) => (
        <div key={i} className="grid gap-4 rounded-lg border border-line bg-ivory p-4 lg:grid-cols-[320px_1fr]">
          <div>
            <p className="mb-2 text-[12px] font-semibold text-ink-700">Slide {i + 1}{i === 0 ? ' · H1' : ''}</p>
            <ImageField value={s.image} onChange={(x) => upd(i, 'image', x)} folder="hero" label="Choose slide image" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Eyebrow"><Input value={s.eyebrow || ''} onChange={(e) => upd(i, 'eyebrow', e.target.value)} /></Field>
            <Field label="Accent words" hint="Must appear in the heading – shown in gold italic"><Input value={s.highlight || ''} onChange={(e) => upd(i, 'highlight', e.target.value)} /></Field>
            <Field label="Heading" className="sm:col-span-2"><Input value={s.heading || ''} onChange={(e) => upd(i, 'heading', e.target.value)} /></Field>
            <Field label="Description" className="sm:col-span-2"><Textarea rows={2} value={s.description || ''} onChange={(e) => upd(i, 'description', e.target.value)} /></Field>
            <Field label="Button label"><Input value={s.ctaLabel || ''} onChange={(e) => upd(i, 'ctaLabel', e.target.value)} /></Field>
            <Field label="Button link"><Input value={s.ctaHref || ''} onChange={(e) => upd(i, 'ctaHref', e.target.value)} placeholder="/properties" /></Field>
            <div className="flex justify-end gap-1 sm:col-span-2">
              <Button size="sm" variant="ghost" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up"><ArrowUp size={14} /></Button>
              <Button size="sm" variant="ghost" onClick={() => move(i, 1)} disabled={i === value.length - 1} aria-label="Move down"><ArrowDown size={14} /></Button>
              <Button size="sm" variant="danger-ghost" onClick={() => onChange(value.filter((_, j) => j !== i))}><Trash2 size={14} /> Remove</Button>
            </div>
          </div>
        </div>
      ))}
      {value.length < 8 && (
        <Button variant="outline" onClick={() => onChange([...value, { ...EMPTY_SLIDE }])}><Plus size={15} /> Add slide</Button>
      )}
    </div>
  );
}
