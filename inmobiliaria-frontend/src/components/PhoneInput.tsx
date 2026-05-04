import { useState, useEffect } from 'react';
import { Phone, ChevronDown } from 'lucide-react';

interface Country {
  code: string;
  name: string;
  flag: string;
  prefix: string;
  mask: string;
}

const countries: Country[] = [
  { code: 'MX', name: 'México', flag: '🇲🇽', prefix: '+52', mask: '99 9999 9999' },
  { code: 'PE', name: 'Perú', flag: '🇵🇪', prefix: '+51', mask: '999 999 999' },
];

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  disabled?: boolean;
}

export function PhoneInput({ value, onChange, onBlur, error, disabled }: PhoneInputProps) {
  const [selectedCountry, setSelectedCountry] = useState<Country>(countries[0]);
  const [isOpen, setIsOpen] = useState(false);
  const [displayValue, setDisplayValue] = useState('');

  useEffect(() => {
    // Initialize display value from stored value
    if (value) {
      const country = countries.find(c => value.startsWith(c.prefix)) || countries[0];
      setSelectedCountry(country);
      const numberOnly = value.replace(country.prefix, '').trim();
      setDisplayValue(formatNumber(numberOnly, country));
    }
  }, []);

  const formatNumber = (input: string, country: Country): string => {
    // Remove all non-digits
    const digits = input.replace(/\D/g, '');

    if (country.code === 'MX') {
      // Format: XX XXXX XXXX
      if (digits.length <= 2) return digits;
      if (digits.length <= 6) return `${digits.slice(0, 2)} ${digits.slice(2)}`;
      return `${digits.slice(0, 2)} ${digits.slice(2, 6)} ${digits.slice(6, 10)}`;
    } else if (country.code === 'PE') {
      // Format: XXX XXX XXX
      if (digits.length <= 3) return digits;
      if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
      return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 9)}`;
    }
    return digits;
  };

  const handleCountryChange = (country: Country) => {
    setSelectedCountry(country);
    setIsOpen(false);
    // Update the full value with new prefix
    const digits = displayValue.replace(/\D/g, '');
    const newValue = digits ? `${country.prefix} ${formatNumber(digits, country)}` : country.prefix;
    onChange(newValue.trim());
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value;
    const digits = input.replace(/\D/g, '');

    // Limit digits based on country
    const maxDigits = selectedCountry.code === 'MX' ? 10 : 9;
    const limitedDigits = digits.slice(0, maxDigits);

    const formatted = formatNumber(limitedDigits, selectedCountry);
    setDisplayValue(formatted);

    const fullValue = limitedDigits ? `${selectedCountry.prefix} ${formatted}` : selectedCountry.prefix;
    onChange(fullValue.trim());
  };

  const handleFocus = () => {
    if (!displayValue) {
      onChange(selectedCountry.prefix);
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="relative flex">
        {/* Country Selector */}
        <div className="relative">
          <button
            type="button"
            onClick={() => !disabled && setIsOpen(!isOpen)}
            disabled={disabled}
            className={`flex items-center gap-2 px-3 py-3 bg-dark-900 border-y border-l rounded-l-lg text-white hover:bg-dark-700 transition-all ${
              error ? 'border-red-500' : 'border-dark-600'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <span className="text-lg">{selectedCountry.flag}</span>
            <span className="text-sm text-gray-300">{selectedCountry.prefix}</span>
            <ChevronDown className="w-4 h-4 text-gray-500" />
          </button>

          {/* Dropdown */}
          {isOpen && !disabled && (
            <div className="absolute top-full left-0 mt-1 w-48 bg-dark-800 border border-dark-600 rounded-lg shadow-xl z-20">
              {countries.map((country) => (
                <button
                  key={country.code}
                  type="button"
                  onClick={() => handleCountryChange(country)}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-dark-700 transition-colors first:rounded-t-lg last:rounded-b-lg"
                >
                  <span className="text-lg">{country.flag}</span>
                  <div className="flex flex-col">
                    <span className="text-sm text-white">{country.name}</span>
                    <span className="text-xs text-gray-400">{country.prefix}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Phone Input */}
        <div className="relative flex-1">
          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            type="tel"
            value={displayValue}
            onChange={handleInputChange}
            onFocus={handleFocus}
            onBlur={onBlur}
            disabled={disabled}
            placeholder={selectedCountry.code === 'MX' ? '55 1234 5678' : '999 999 999'}
            className={`w-full pl-10 pr-4 py-3 bg-dark-900 border-y border-r rounded-r-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 transition-all ${
              error
                ? 'border-red-500 focus:ring-red-500/20'
                : 'border-dark-600 focus:border-red-500 focus:ring-red-500/20'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          />
        </div>
      </div>

      {/* Click outside to close dropdown */}
      {isOpen && !disabled && (
        <div
          className="fixed inset-0 z-10"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}
