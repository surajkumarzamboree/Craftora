import React from 'react';
import { Search, X } from 'lucide-react';

interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  onClear?: () => void;
}

export function SearchInput({ value, onChange, onClear, className = '', ...props }: SearchInputProps) {
  return (
    <div className={`relative flex items-center ${className}`}>
      <Search className="w-4 h-4 text-warm-stone absolute left-3 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={onChange}
        className="w-full text-xs pl-9 pr-8 py-2 bg-white border border-border rounded-lg focus:outline-none focus:ring-1 focus:ring-terracotta focus:border-terracotta placeholder:text-warm-stone/60"
        {...props}
      />
      {value && onClear && (
        <button
          type="button"
          onClick={onClear}
          className="absolute right-2.5 p-0.5 rounded text-warm-stone hover:text-deep-navy"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
