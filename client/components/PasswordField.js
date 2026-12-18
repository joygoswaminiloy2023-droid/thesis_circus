'use client';
import { useState } from 'react';
import { Check, Eye, EyeOff, X } from 'lucide-react';
import { PASSWORD_RULES } from '@/lib/constants';

export default function PasswordField({ value, onChange, showRules = false, id = 'password', autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <div className="relative">
        <input id={id} type={show ? 'text' : 'password'} className="input pr-11" value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} required />
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink">
          {show ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
      {showRules && (
        <ul className="mt-2.5 grid grid-cols-1 gap-1 sm:grid-cols-2">
          {PASSWORD_RULES.map((r) => {
            const ok = r.test(value);
            return (
              <li key={r.id} className={`flex items-center gap-1.5 text-xs transition-colors ${ok ? 'text-[#1f9d7e]' : 'text-muted'}`}>
                {ok ? <Check size={13} /> : <X size={13} />} {r.label}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
