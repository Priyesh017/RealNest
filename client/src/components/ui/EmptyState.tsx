import { SearchX } from 'lucide-react';

interface EmptyStateProps {
  heading?: string;
  subtitle?: string;
  icon?: React.ReactNode;
}

export function EmptyState({
  heading = 'Nothing here yet',
  subtitle = 'No results found.',
  icon,
}: EmptyStateProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '4rem 2rem',
        textAlign: 'center',
        gap: '1rem',
        color: 'var(--color-slate)',
      }}
    >
      <div style={{ color: '#94a3b8' }}>
        {icon ?? <SearchX size={48} strokeWidth={1.5} />}
      </div>
      <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-heading)', color: '#1e293b', margin: 0 }}>
        {heading}
      </h3>
      <p style={{ fontSize: '0.9rem', maxWidth: '24rem', margin: 0 }}>{subtitle}</p>
    </div>
  );
}
