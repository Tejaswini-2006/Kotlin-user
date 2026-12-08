import type { CategoryScore } from '../types';

interface CategoryBreakdownProps {
  readonly title: string;
  readonly categories: readonly CategoryScore[];
}

export function CategoryBreakdown({ title, categories }: CategoryBreakdownProps) {
  if (categories.length === 0) return null;

  return (
    <div className="mt-4 border-t border-black/10 pt-4">
      <h4 className="text-xs font-bold uppercase tracking-wider opacity-85">{title}</h4>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
        {categories.map((cat) => (
          <li
            key={cat.category}
            className="flex items-center justify-between rounded-lg bg-white/75 px-3 py-1.5 text-sm text-slate-900"
          >
            <span className="font-medium">{cat.label}</span>
            <span className="font-bold">
              +{cat.cappedScore}
              <span className="text-xs font-normal text-slate-500">/{cat.maxCap}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
