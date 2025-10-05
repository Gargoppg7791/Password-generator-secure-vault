import { useState } from 'react';
import { RefreshCw, Copy, Check } from 'lucide-react';
import { generatePassword } from '../lib/crypto';

interface PasswordGeneratorProps {
  onUse?: (password: string) => void;
}

export function PasswordGenerator({ onUse }: PasswordGeneratorProps) {
  const [password, setPassword] = useState('');
  const [length, setLength] = useState(16);
  const [copied, setCopied] = useState(false);

  const generate = () => {
    const newPassword = generatePassword(length);
    setPassword(newPassword);
    setCopied(false);
  };

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(password);
    setCopied(true);

    setTimeout(() => setCopied(false), 2000);
  };

  const handleUse = () => {
    if (onUse && password) {
      onUse(password);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 space-y-4">
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
        Password Generator
      </h3>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Length: {length}
          </label>
          <input
            type="range"
            min="8"
            max="32"
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={password}
            readOnly
            placeholder="Click generate to create a password"
            className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg font-mono text-sm text-slate-900 dark:text-white"
          />
          <button
            onClick={copyToClipboard}
            disabled={!password}
            className="p-3 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
            title="Copy to clipboard"
          >
            {copied ? (
              <Check className="w-5 h-5 text-green-600 dark:text-green-400" />
            ) : (
              <Copy className="w-5 h-5 text-slate-700 dark:text-slate-300" />
            )}
          </button>
        </div>

        <div className="flex gap-2">
          <button
            onClick={generate}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Generate
          </button>

          {onUse && (
            <button
              onClick={handleUse}
              disabled={!password}
              className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
            >
              Use Password
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
