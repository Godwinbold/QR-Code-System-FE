import { Search, X } from 'lucide-react';
import { useDebounce } from '../../hooks';
import { useEffect, useState } from 'react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  debounce?: number;
  className?: string;
}

export function SearchBar({ value, onChange, placeholder = 'Search...', debounce = 300, className = '' }: SearchBarProps) {
  const [localValue, setLocalValue] = useState(value);
  const debounced = useDebounce(localValue, debounce);

  useEffect(() => { onChange(debounced); }, [debounced]);
  useEffect(() => { setLocalValue(value); }, [value]);

  return (
    <div className={`relative ${className}`}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
      <input
        type="text"
        value={localValue}
        onChange={e => setLocalValue(e.target.value)}
        placeholder={placeholder}
        className="input pl-9 pr-9"
      />
      {localValue && (
        <button
          onClick={() => { setLocalValue(''); onChange(''); }}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
