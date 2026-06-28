export function Spinner({ size = 24 }: { size?: number }) {
  return (
    <div
      className="spinner"
      style={{
        width: size,
        height: size,
        border: '3px solid #e2e8f0',
        borderTopColor: '#1B3FA0',
        borderRadius: '50%',
        display: 'inline-block',
        flexShrink: 0,
      }}
    />
  );
}
