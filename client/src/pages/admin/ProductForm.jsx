import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import ImageField from '../../components/admin/ImageField';
import { useApi } from '../../hooks/useApi';

const Section = ({ n, title, children }) => <section className="card p-5 sm:p-6"><h2 className="mb-4 text-lg">{n}. {title}</h2><div className="space-y-4">{children}</div></section>;
const F = ({ label, error, children }) => <div><label className="label">{label}</label>{children}{error && <p className="err">{error.message}</p>}</div>;
const blank = { name: '', sku: '', category: '', description: '', shortDescription: '', price: '', compareAtPrice: '', material: '', tags: '', images: [], variants: [{ size: '', color: '', sku: '', stock: 0, isActive: true }], specifications: [], isFeatured: false, isPublished: false, status: 'active', seoTitle: '', seoDescription: '' };

export default function ProductForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const editing = Boolean(id);
  const cats = useApi('/admin/categories');
  const { register, control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ defaultValues: blank });
  const variants = useFieldArray({ control, name: 'variants' });
  const specs = useFieldArray({ control, name: 'specifications' });
  const [loaded, setLoaded] = useState(!editing);

  useEffect(() => {
    if (!editing) return;
    api.get(`/admin/products/${id}`).then(({ data }) => { const p = data.data; reset({ ...p, category: p.category, tags: (p.tags || []).join(', '), compareAtPrice: p.compareAtPrice ?? '' }); setLoaded(true); }).catch((e) => toast.error(errMsg(e)));
  }, [id, editing, reset]);

  const submit = async (v) => {
    const body = { ...v, price: Number(v.price), compareAtPrice: v.compareAtPrice === '' ? null : Number(v.compareAtPrice), tags: v.tags.split(',').map((t) => t.trim()).filter(Boolean),
      variants: v.variants.map((x) => ({ ...x, stock: Number(x.stock) || 0, priceOverride: x.priceOverride === '' || x.priceOverride == null ? null : Number(x.priceOverride) })) };
    try { if (editing) await api.put(`/admin/products/${id}`, body); else await api.post('/admin/products', body); toast.success(editing ? 'Product saved' : 'Product created'); nav('/admin/products'); } catch (e) { toast.error(errMsg(e)); }
  };
  if (!loaded) return <p className="text-sm">Loading…</p>;

  return (
    <form onSubmit={handleSubmit(submit)} className="max-w-4xl space-y-6"><h1 className="text-3xl">{editing ? 'Edit product' : 'Add product'}</h1>
      <Section n={1} title="Basic information">
        <F label="Name" error={errors.name}><input className="input" {...register('name', { required: 'Name is required' })} /></F>
        <F label="Short description"><input className="input" maxLength={300} {...register('shortDescription')} /></F>
        <F label="Description"><textarea rows={5} className="input" {...register('description')} /></F>
        <div className="grid gap-4 sm:grid-cols-2"><F label="Material"><input className="input" {...register('material')} /></F><F label="Tags (comma separated)"><input className="input" {...register('tags')} /></F></div>
        <div><p className="label">Specifications</p>{specs.fields.map((f, i) => <div key={f.id} className="mb-2 flex gap-2"><input className="input" placeholder="Label" {...register(`specifications.${i}.label`)} /><input className="input" placeholder="Value" {...register(`specifications.${i}.value`)} /><button type="button" onClick={() => specs.remove(i)} aria-label="Remove"><Trash2 size={16} /></button></div>)}<button type="button" className="btn-outline btn-sm" onClick={() => specs.append({ label: '', value: '' })}><Plus size={14} /> Add specification</button></div>
      </Section>
      <Section n={2} title="Product images"><Controller control={control} name="images" render={({ field }) => <ImageField multiple value={field.value} onChange={field.onChange} />} /><p className="text-xs text-espresso/55">The first image is the main image. JPG, PNG or WebP, up to 5 MB each.</p></Section>
      <Section n={3} title="Pricing"><div className="grid gap-4 sm:grid-cols-2"><F label="Price" error={errors.price}><input type="number" min="0" step="1" className="input" {...register('price', { required: 'Price is required', min: { value: 0, message: 'Must be 0 or more' } })} /></F><F label="Original price (optional, shown crossed out)"><input type="number" min="0" className="input" {...register('compareAtPrice')} /></F></div></Section>
      <Section n={4} title="Category"><F label="Category" error={errors.category}><select className="input" {...register('category', { required: 'Choose a category' })}><option value="">Select…</option>{cats.data?.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></F><F label="SKU" error={errors.sku}><input className="input" {...register('sku', { required: 'SKU is required' })} /></F></Section>
      <Section n={5} title="Variants & inventory"><p className="text-xs text-espresso/60">Handmade items without sizes: keep one row and leave size and colour blank. {editing && 'Existing stock is changed from the Inventory page so every change is logged.'}</p>
        <div className="space-y-3">{variants.fields.map((f, i) => <div key={f.id} className="grid grid-cols-2 gap-2 rounded-xl bg-cream p-3 sm:grid-cols-6"><input className="input" placeholder="Size" {...register(`variants.${i}.size`)} /><input className="input" placeholder="Colour" {...register(`variants.${i}.color`)} /><input className="input" placeholder="Variant SKU" {...register(`variants.${i}.sku`)} /><input type="number" min="0" className="input" placeholder="Stock" disabled={editing && Boolean(f._id)} title={editing && f._id ? 'Edit on the Inventory page' : ''} {...register(`variants.${i}.stock`)} /><input type="number" min="0" className="input" placeholder="Price override" {...register(`variants.${i}.priceOverride`)} /><div className="flex items-center justify-between gap-2 text-sm"><label className="flex items-center gap-1"><input type="checkbox" {...register(`variants.${i}.isActive`)} /> Active</label><button type="button" aria-label="Remove variant" onClick={() => variants.fields.length > 1 && variants.remove(i)}><Trash2 size={16} /></button></div></div>)}</div>
        <button type="button" className="btn-outline btn-sm" onClick={() => variants.append({ size: '', color: '', sku: '', stock: 0, isActive: true })}><Plus size={14} /> Add variant</button></Section>
      <Section n={6} title="SEO"><F label="SEO title (max 70)"><input maxLength={70} className="input" {...register('seoTitle')} /></F><F label="SEO description (max 160)"><textarea maxLength={160} rows={2} className="input" {...register('seoDescription')} /></F></Section>
      <Section n={7} title="Publishing"><div className="flex flex-wrap items-center gap-6 text-sm"><label className="flex items-center gap-2"><input type="checkbox" {...register('isPublished')} /> Published</label><label className="flex items-center gap-2"><input type="checkbox" {...register('isFeatured')} /> Featured</label><label className="flex items-center gap-2">Status <select className="input w-auto" {...register('status')}><option value="active">Active</option><option value="sold_out">Mark as sold out</option><option value="archived">Archived</option></select></label></div></Section>
      <div className="flex gap-3"><button className="btn-primary" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Save product'}</button><button type="button" className="btn-outline" onClick={() => nav('/admin/products')}>Cancel</button></div>
    </form>
  );
}
