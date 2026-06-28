/**
 * Lightweight toast notifications without external dependencies.
 * Usage: toast.success('Message') or toast.error('Message')
 */

type ToastType = 'success' | 'error' | 'info';

function showToast(message: string, type: ToastType = 'info') {
  const container = document.getElementById('rn-toast-container') || createContainer();

  const el = document.createElement('div');
  el.className = `rn-toast rn-toast--${type}`;
  el.setAttribute('role', 'alert');

  const icon = type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ';
  el.innerHTML = `<span class="rn-toast-icon">${icon}</span><span class="rn-toast-msg">${message}</span>`;

  container.appendChild(el);

  // Animate in
  requestAnimationFrame(() => el.classList.add('rn-toast--visible'));

  // Remove after 3.5s
  setTimeout(() => {
    el.classList.remove('rn-toast--visible');
    el.addEventListener('transitionend', () => el.remove());
  }, 3500);
}

function createContainer(): HTMLElement {
  const c = document.createElement('div');
  c.id = 'rn-toast-container';
  c.style.cssText = `
    position: fixed; bottom: 1.5rem; right: 1.5rem; z-index: 9999;
    display: flex; flex-direction: column; gap: 0.5rem; pointer-events: none;
  `;
  document.body.appendChild(c);

  // Inject styles once
  if (!document.getElementById('rn-toast-styles')) {
    const style = document.createElement('style');
    style.id = 'rn-toast-styles';
    style.textContent = `
      .rn-toast {
        display: flex; align-items: center; gap: 0.5rem;
        padding: 0.75rem 1.25rem;
        border-radius: 0.875rem;
        font-size: 0.875rem; font-weight: 600;
        color: white;
        box-shadow: 0 8px 32px rgba(0,0,0,0.18);
        opacity: 0; transform: translateX(1rem);
        transition: opacity 0.25s ease, transform 0.25s ease;
        pointer-events: auto;
        max-width: 24rem;
      }
      .rn-toast--visible { opacity: 1; transform: translateX(0); }
      .rn-toast--success { background: #10B981; }
      .rn-toast--error   { background: #EF4444; }
      .rn-toast--info    { background: #3B82F6; }
      .rn-toast-icon     { font-size: 1rem; font-weight: 900; }
    `;
    document.head.appendChild(style);
  }

  return c;
}

export const toast = {
  success: (msg: string) => showToast(msg, 'success'),
  error:   (msg: string) => showToast(msg, 'error'),
  info:    (msg: string) => showToast(msg, 'info'),
};
