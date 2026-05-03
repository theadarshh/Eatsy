export default function Footer() {
  return (
    <footer style={{ background: '#1a1a2e', color: '#9ca3af', padding: '40px 16px 24px', marginTop: 'auto' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 32, marginBottom: 32 }}>
          <div>
            <h3 style={{ color: '#ff5722', fontWeight: 800, fontSize: 20, marginBottom: 10 }}>🍽️ Eatsy</h3>
            <p style={{ fontSize: 14, lineHeight: 1.7 }}>Eat Easy, Live Happy. Delivering joy to your doorstep.</p>
          </div>
          {[
            { title: 'Company', links: ['About Us', 'Careers', 'Blog', 'Press'] },
            { title: 'For Partners', links: ['Partner with us', 'Restaurant apps', 'Delivery with Eatsy'] },
            { title: 'Legal', links: ['Privacy Policy', 'Terms of Service', 'Cookie Policy'] },
          ].map((col) => (
            <div key={col.title}>
              <h4 style={{ color: '#fff', fontWeight: 600, marginBottom: 12, fontSize: 15 }}>{col.title}</h4>
              {col.links.map((l) => (
                <p key={l} style={{ fontSize: 14, marginBottom: 8, cursor: 'pointer', transition: 'color .2s' }}
                  onMouseEnter={(e) => (e.target.style.color = '#ff5722')}
                  onMouseLeave={(e) => (e.target.style.color = '#9ca3af')}
                >{l}</p>
              ))}
            </div>
          ))}
        </div>
        <div style={{ borderTop: '1px solid #374151', paddingTop: 20, textAlign: 'center', fontSize: 13 }}>
          © {new Date().getFullYear()} Eatsy. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
