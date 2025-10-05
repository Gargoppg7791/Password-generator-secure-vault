import { useState, useEffect } from 'react';
import { Eye, EyeOff, Copy, CreditCard as Edit, Trash2, ExternalLink, Check } from 'lucide-react';
import { VaultItemData } from '../lib/crypto';

interface VaultItemCardProps {
  id: string;
  data: VaultItemData;
  onEdit: () => void;
  onDelete: () => void;
}

export function VaultItemCard({ data, onEdit, onDelete }: VaultItemCardProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    if (copiedField) {
      const timer = setTimeout(() => {
        setCopiedField(null);
      }, 15000);

      return () => clearTimeout(timer);
    }
  }, [copiedField]);

  const copyToClipboard = async (text: string, field: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedField(field);
  };

  const CopyButton = ({ text, field }: { text: string; field: string }) => {
    const isCopied = copiedField === field;

    return (
      <button
        onClick={() => copyToClipboard(text, field)}
        className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition-colors"
        title="Copy to clipboard"
      >
        {isCopied ? (
          <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
        ) : (
          <Copy className="w-4 h-4 text-slate-500 dark:text-slate-400" />
        )}
      </button>
    );
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-lg transition-shadow p-5 space-y-4">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">
            {data.title}
          </h3>
          {data.url && (
            <a
              href={data.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
              {new URL(data.url).hostname}
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={onEdit}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
            title="Edit"
          >
            <Edit className="w-4 h-4 text-slate-600 dark:text-slate-400" />
          </button>
          <button
            onClick={onDelete}
            className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            title="Delete"
          >
            <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {data.username && (
          <div className="flex items-center justify-between gap-2 p-3 bg-slate-50 dark:bg-slate-900 rounded-lg">
            <div className="flex-1 min-w-0">
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Username</div>
              <div className="text-sm text-slate-900 dark:text-white font-mono truncate">
                {data.username}
              </div>
            </div>
            <CopyButton text={data.username} field="username" />
          </div>
        )}

        {data.password && (
          <div className="flex items-center justify-between gap-2 p-3 bg-slate-50 dark:bg-slate-900 rounded-lg">
            <div className="flex-1 min-w-0">
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Password</div>
              <div className="text-sm text-slate-900 dark:text-white font-mono truncate">
                {showPassword ? data.password : '••••••••••••'}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setShowPassword(!showPassword)}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition-colors"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                ) : (
                  <Eye className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                )}
              </button>
              <CopyButton text={data.password} field="password" />
            </div>
          </div>
        )}

        {data.notes && (
          <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg">
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Notes</div>
            <div className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
              {data.notes}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
