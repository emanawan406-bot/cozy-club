import { useRef, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';

// multiple=false: value is {url,publicId}; multiple=true: value is an array
export default function ImageField({ value, onChange, multiple = false, max = 10 }) {
  const ref = useRef();
  const [busy, setBusy] = useState(false);
  const list = multiple ? value || [] : value?.url ? [value] : [];

  const pick = async (e) => {
    const files = [...e.target.files];
    e.target.value = '';
    if (!files.length) return;
    if (multiple && list.length + files.length > max) return toast.error(`Up to ${max} images`);
    const fd = new FormData();
    files.slice(0, multiple ? max : 1).forEach((f) => fd.append('images', f));
    setBusy(true);
    try {
      const { data } = await api.post('/admin/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      onChange(multiple ? [...list, ...data.data] : data.data[0]);
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  // Removing only detaches the image; the server deletes it from Cloudinary when the record is saved.
  const removeAt = (i) => onChange(multiple ? list.filter((_, x) => x !== i) : {});

  return (
    <div className="flex flex-wrap gap-3">
      {list.map((im, i) => (
        <div key={im.publicId || im.url} className="relative h-24 w-20 overflow-hidden rounded-xl border border-espresso/10">
          <img src={im.url} alt="" className="h-full w-full object-cover" />
          <button type="button" onClick={() => removeAt(i)} aria-label="Remove image" className="absolute right-1 top-1 rounded-full bg-offwhite p-0.5 shadow"><X size={14} /></button>
          {multiple && i === 0 && <span className="absolute bottom-0 inset-x-0 bg-espresso/70 text-center text-[10px] text-offwhite">Main</span>}
        </div>
      ))}
      {(multiple ? list.length < max : true) && (
        <button type="button" onClick={() => ref.current.click()} disabled={busy} className="flex h-24 w-20 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-espresso/30 text-xs text-espresso/60 hover:bg-beige/50">
          <ImagePlus size={18} />{busy ? 'Uploading' : !multiple && list.length ? 'Replace' : 'Add'}
        </button>
      )}
      <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} hidden onChange={pick} />
    </div>
  );
}
