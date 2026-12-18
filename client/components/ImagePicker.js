'use client';
import { useEffect, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import Avatar from './Avatar';
import { assetUrl } from '@/lib/api';

export default function ImagePicker({ name, current, file, onChange, onRemove }) {
  const [preview, setPreview] = useState(null);
  useEffect(() => {
    if (!file) { setPreview(null); return; }
    const u = URL.createObjectURL(file);
    setPreview(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  const shown = preview || assetUrl(current);
  return (
    <div className="flex items-center gap-4">
      {shown ? <Avatar name={name} src={shown} size={64} /> : <span className="grid h-16 w-16 place-items-center rounded-full border-2 border-dashed border-line text-muted"><ImagePlus size={22} /></span>}
      <div className="flex flex-wrap gap-2">
        <label className="btn-ghost btn-sm cursor-pointer">
          {shown ? 'Change photo' : 'Upload photo'}
          <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" onChange={(e) => e.target.files?.[0] && onChange(e.target.files[0])} />
        </label>
        {shown && <button type="button" onClick={onRemove} className="btn-ghost btn-sm text-red"><X size={14} /> Remove</button>}
      </div>
    </div>
  );
}
