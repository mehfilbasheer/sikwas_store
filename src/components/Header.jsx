import React from 'react';
import logoImg from '../assets/logo.png';

function Header({
  searchQuery,
  setSearchQuery,
  searchBarOpen,
  setSearchBarOpen,
  mobileMenuOpen,
  setMobileMenuOpen,
  setActiveCategory
}) {
  return (
    <header className="header">
      <div className="header-container">
        <div className="logo" style={{ display: 'flex', alignItems: 'center' }}>
          <a href="#home" className="logo-link" style={{ display: 'flex', alignItems: 'center' }}>
            <img src={logoImg} alt="AYORA Logo" style={{ height: '36px', width: 'auto', objectFit: 'contain' }} />
          </a>
        </div>

        <nav className={`nav-menu ${mobileMenuOpen ? 'open' : ''}`}>
          <a
            href="#home"
            className="nav-link"
            onClick={() => {
              setMobileMenuOpen(false);
              setActiveCategory("all");
            }}
          >
            Home
          </a>
          <a
            href="#shop"
            className="nav-link"
            onClick={() => {
              setMobileMenuOpen(false);
              setActiveCategory("all");
            }}
          >
            Shop Collection
          </a>
          <a
            href="#about"
            className="nav-link"
            onClick={() => setMobileMenuOpen(false)}
          >
            Our Story
          </a>
          <a
            href="#contact"
            className="nav-link"
            onClick={() => setMobileMenuOpen(false)}
          >
            Contact
          </a>
        </nav>

        <div className="header-actions">
          <button
            className="icon-btn search-toggle"
            onClick={() => {
              setSearchBarOpen(!searchBarOpen);
              if (!searchBarOpen) {
                setTimeout(() => document.getElementById("searchInput")?.focus(), 100);
              }
            }}
            aria-label="Toggle Search"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </button>

          <a
            href="https://wa.me/919633105505"
            target="_blank"
            rel="noopener noreferrer"
            className="whatsapp-nav-btn"
            aria-label="Contact WhatsApp"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.73-1.45L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.967C16.59 2.022 14.12 1 11.49 1 6.054 1 1.63 5.37 1.626 10.799c-.001 1.704.469 3.371 1.36 4.885l-.993 3.624 3.72-1.002zM18.06 14.92c-.352-.177-2.091-1.03-2.413-1.147-.323-.118-.557-.177-.79.177-.234.354-.903 1.147-1.107 1.382-.204.236-.408.265-.76.088-.352-.177-1.49-.55-2.84-1.758-1.05-.939-1.759-2.1-1.964-2.455-.205-.353-.022-.544.154-.72.158-.158.352-.412.528-.618.176-.206.235-.353.352-.589.118-.235.059-.441-.03-.618-.088-.176-.79-1.902-1.082-2.607-.285-.688-.573-.595-.79-.606-.204-.01-.439-.012-.673-.012-.235 0-.616.088-.938.441-.322.353-1.23 1.205-1.23 2.939 0 1.735 1.26 3.411 1.437 3.646.176.235 2.48 3.788 6.007 5.31.839.362 1.493.578 2.003.74.843.268 1.611.23 2.217.14.677-.1 2.091-.855 2.384-1.679.293-.824.293-1.53.205-1.679-.088-.148-.323-.236-.675-.413z" />
            </svg>
          </a>

          <button
            className={`mobile-nav-toggle ${mobileMenuOpen ? 'open' : ''}`}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Menu"
          >
            <span className="bar"></span>
            <span className="bar"></span>
            <span className="bar"></span>
          </button>
        </div>
      </div>

      {/* Collapsible Search Bar */}
      <div className={`search-overlay-bar ${searchBarOpen ? 'open' : ''}`}>
        <div className="search-input-wrapper">
          <input
            type="text"
            id="searchInput"
            placeholder="Search for collections, kurthis, abayas..."
            autoComplete="off"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button
            className="search-clear-btn"
            onClick={() => {
              setSearchQuery("");
              setSearchBarOpen(false);
            }}
            aria-label="Clear Search"
          >
            &times;
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
