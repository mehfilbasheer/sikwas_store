import React from 'react';
import logoImg from '../assets/logo.png';

function Footer({ setActiveCategory, categories = [] }) {
  return (
    <footer id="contact" className="footer">
      <div className="footer-top">
        <div className="footer-brand-column">
          <h2 className="footer-logo" style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
            <img src={logoImg} alt="AYORA Logo" style={{ height: '32px', width: 'auto', objectFit: 'contain', filter: 'brightness(0.95)' }} />
          </h2>
          <p>Bringing elegance and comfort directly to your wardrobe. Our personal checkout experience ensures absolute satisfaction.</p>
          <div className="kerala-badge">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z"></path>
              <path d="M12 6a6 6 0 1 0 6 6 6 6 0 0 0-6-6z"></path>
            </svg>
            <span>Kerala, India</span>
          </div>
        </div>

        <div className="footer-links-column">
          <h3>Explore</h3>
          <ul>
            <li><a href="#home">Home</a></li>
            <li><a href="#shop">Shop Collection</a></li>
            <li><a href="#about">Our Story</a></li>
          </ul>
        </div>

        <div className="footer-links-column">
          <h3>Collections</h3>
          <ul>
            {categories.map(cat => (
              <li key={cat.slug}>
                <a href="#shop" onClick={() => setActiveCategory(cat.slug)}>
                  {cat.name}
                </a>
              </li>
            ))}
            <li><a href="#shop" onClick={() => setActiveCategory("all")}>New Arrivals</a></li>
          </ul>
        </div>

        <div className="footer-contact-column">
          <h3>Contact &amp; Support</h3>
          <p>Have questions about sizing, fabric, or shipping? Chat directly with us.</p>
          <a
            href="https://wa.me/919633105505?text=Hi%20Ayora%2C%20I%20have%20a%20question%20about%20your%20products."
            target="_blank"
            rel="noopener noreferrer"
            className="whatsapp-footer-btn"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.73-1.45L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.967C16.59 2.022 14.12 1 11.49 1 6.054 1 1.63 5.37 1.626 10.799c-.001 1.704.469 3.371 1.36 4.885l-.993 3.624 3.72-1.002zM18.06 14.92c-.352-.177-2.091-1.03-2.413-1.147-.323-.118-.557-.177-.79.177-.234.354-.903 1.147-1.107 1.382-.204.236-.408.265-.76.088-.352-.177-1.49-.55-2.84-1.758-1.05-.939-1.759-2.1-1.964-2.455-.205-.353-.022-.544.154-.72.158-.158.352-.412.528-.618.176-.206.235-.353.352-.589.118-.235.059-.441-.03-.618-.088-.176-.79-1.902-1.082-2.607-.285-.688-.573-.595-.79-.606-.204-.01-.439-.012-.673-.012-.235 0-.616.088-.938.441-.322.353-1.23 1.205-1.23 2.939 0 1.735 1.26 3.411 1.437 3.646.176.235 2.48 3.788 6.007 5.31.839.362 1.493.578 2.003.74.843.268 1.611.23 2.217.14.677-.1 2.091-.855 2.384-1.679.293-.824.293-1.53.205-1.679-.088-.148-.323-.236-.675-.413z" />
            </svg>
            <span>WhatsApp: +910633105505</span>
          </a>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; 2026 Ayora Boutique. Crafted with class. Delivering elegance all over Kerala.</p>
      </div>
    </footer>
  );
}

export default Footer;
