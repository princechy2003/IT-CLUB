import { ImagePlus } from 'lucide-react';
import Input from '../ui/Input';

// One image slot with two ways to fill it: upload a file, or paste a link
// from any website. Both write the same value (a URL).
export default function ImageField({
  label = 'Image',
  value,
  onChange,
  onUpload,
  uploading = false,
  disabled = false,
  hint,
}) {
  const name = label.toLowerCase();

  return (
    <div className="mt-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
      <div className="flex flex-wrap items-center gap-3">
        <label
          className={
            'inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 px-3.5 py-2 text-[12px] text-slate-300 hover:bg-white/[0.06] ' +
            (uploading || disabled ? 'pointer-events-none opacity-60' : '')
          }
        >
          <ImagePlus size={14} /> {uploading ? 'Uploading…' : `Upload ${name}`}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (file) onUpload?.(file);
            }}
            disabled={uploading || disabled}
          />
        </label>
        {value && (
          <>
            <img src={value} alt="" className="h-10 rounded-lg border border-white/10 object-cover" />
            <button
              type="button"
              onClick={() => onChange('')}
              className="text-[11px] text-red-300 hover:underline"
            >
              Remove {name}
            </button>
          </>
        )}
      </div>

      <Input
        containerClassName="mt-3"
        label={`Or paste a ${name} link from online`}
        placeholder="https://images.example.com/photo.jpg"
        value={value || ''}
        onChange={(event) => onChange(event.target.value)}
        hint={hint ?? 'Open the image on a website, copy its address, and paste it here.'}
      />
    </div>
  );
}
