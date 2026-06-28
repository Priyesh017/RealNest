import React from 'react';
import { Home, Mail, Phone } from 'lucide-react';
import { Link } from '@tanstack/react-router';

export function Footer() {
  return (
    <footer
      style={{
        background: 'var(--color-navy)',
        color: 'rgba(255,255,255,0.7)',
        marginTop: 'auto',
      }}
    >
      <div className="page-container" style={{ padding: '3rem 1.5rem 2rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '2.5rem',
            marginBottom: '2.5rem',
          }}
        >
          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <div
                style={{
                  background: 'var(--color-gold)',
                  borderRadius: '0.4rem',
                  padding: '0.3rem',
                  display: 'flex',
                }}
              >
                <Home size={16} color="var(--color-navy)" strokeWidth={2.5} />
              </div>
              <span
                style={{
                  color: 'white',
                  fontFamily: 'var(--font-heading)',
                  fontWeight: 700,
                  fontSize: '1.1rem',
                }}
              >
                RealNest
              </span>
            </div>
            <p style={{ fontSize: '0.85rem', lineHeight: 1.7, maxWidth: '220px' }}>
              Discover premium properties for sale and rent across India. Your dream home awaits.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4
              style={{
                color: 'white',
                fontFamily: 'var(--font-heading)',
                fontSize: '1rem',
                marginBottom: '0.875rem',
              }}
            >
              Explore
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <FooterLink to="/" label="All Listings" />
              <FooterLink to="/" label="For Sale" />
              <FooterLink to="/" label="For Rent" />
            </div>
          </div>

          {/* Account */}
          <div>
            <h4
              style={{
                color: 'white',
                fontFamily: 'var(--font-heading)',
                fontSize: '1rem',
                marginBottom: '0.875rem',
              }}
            >
              Account
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <FooterLink to="/login" label="Login" />
              <FooterLink to="/register" label="Customer Registration" />
              <Link
                to="/register"
                className="text-slate-400 hover:text-white transition-colors text-sm flex items-center gap-1 font-semibold text-rose-400 hover:text-rose-300"
              >
                Seller Registration <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded text-slate-300 font-normal">Admin Approval</span>
              </Link>
              <FooterLink to="/dashboard" label="My Dashboard" />
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4
              style={{
                color: 'white',
                fontFamily: 'var(--font-heading)',
                fontSize: '1rem',
                marginBottom: '0.875rem',
              }}
            >
              Contact
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Mail size={14} />
                <span>hello@realnest.in</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Phone size={14} />
                <span>+91 98765 43210</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          style={{
            borderTop: '1px solid rgba(255,255,255,0.1)',
            paddingTop: '1.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.5rem',
            fontSize: '0.8rem',
          }}
        >
          <span>© 2026 RealNest. All rights reserved.</span>
          <span style={{ color: 'rgba(255,255,255,0.4)' }}>
            Built with ❤ in India
          </span>
        </div>
      </div>
    </footer>
  );
}

function FooterLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      style={{
        color: 'rgba(255,255,255,0.65)',
        fontSize: '0.85rem',
        transition: 'color 0.2s',
        display: 'block',
      }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--color-gold)'; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(255,255,255,0.65)'; }}
    >
      {label}
    </Link>
  );
}
