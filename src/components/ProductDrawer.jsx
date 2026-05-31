import React, { useState, useEffect } from 'react';

function ProductDrawer({ 
  product, 
  isOpen, 
  onClose, 
  selectedSize, 
  setSelectedSize, 
  onOrder,
  sizeGuideMap
}) {
  const [activeSlide, setActiveSlide] = useState(0);

  // Reset active slide when a new product is selected
  useEffect(() => {
    setActiveSlide(0);
  }, [product]);

  // Automatic slideshow scroll (4 seconds interval)
  useEffect(() => {
    if (!isOpen || !product || !product.images || product.images.length <= 1) return;

    const slideTimer = setInterval(() => {
      setActiveSlide(prev => (prev + 1) % product.images.length);
    }, 4000);

    return () => clearInterval(slideTimer);
  }, [isOpen, product, activeSlide]);

  const handleNextSlide = (e) => {
    e.stopPropagation();
    if (!product || !product.images) return;
    setActiveSlide(prev => (prev + 1) % product.images.length);
  };

  const handlePrevSlide = (e) => {
    e.stopPropagation();
    if (!product || !product.images) return;
    setActiveSlide(prev => (prev - 1 + product.images.length) % product.images.length);
  };

  const displayImages = product?.images || [];

  return (
    <div 
      className={`modal-backdrop ${isOpen ? 'open' : ''}`} 
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal-drawer">
        <button className="close-modal-btn" onClick={onClose} aria-label="Close details">&times;</button>
        
        {product && (
          <div className="modal-content-container">
            
            {/* Image Slider Carousel */}
            <div className="detail-carousel-container" style={{ position: 'relative', overflow: 'hidden', marginBottom: '2rem' }}>
              <div className="detail-img-wrapper" style={{ marginBottom: '0' }}>
                <img 
                  src={displayImages[activeSlide] || 'assets/hero.png'} 
                  alt={`${product.title} view ${activeSlide + 1}`} 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              {/* Navigation Arrows overlay */}
              {displayImages.length > 1 && (
                <>
                  <button 
                    className="carousel-nav-btn prev" 
                    onClick={handlePrevSlide}
                    style={{ position: 'absolute', top: '50%', left: '1rem', transform: 'translateY(-50%)', backgroundColor: 'rgba(255,255,255,0.75)', color: 'var(--text-primary)', border: 'none', width: '38px', height: '38px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold', boxShadow: 'var(--shadow-sm)', cursor: 'pointer', zIndex: '10' }}
                  >
                    &#8249;
                  </button>
                  <button 
                    className="carousel-nav-btn next" 
                    onClick={handleNextSlide}
                    style={{ position: 'absolute', top: '50%', right: '1rem', transform: 'translateY(-50%)', backgroundColor: 'rgba(255,255,255,0.75)', color: 'var(--text-primary)', border: 'none', width: '38px', height: '38px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold', boxShadow: 'var(--shadow-sm)', cursor: 'pointer', zIndex: '10' }}
                  >
                    &#8250;
                  </button>

                  {/* Dot Indicators */}
                  <div style={{ position: 'absolute', bottom: '1rem', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '0.5rem', zIndex: '10' }}>
                    {displayImages.map((_, idx) => (
                      <span 
                        key={idx}
                        onClick={() => setActiveSlide(idx)}
                        style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: activeSlide === idx ? 'var(--text-primary)' : 'rgba(255,255,255,0.5)', cursor: 'pointer', border: '1px solid rgba(0,0,0,0.1)' }}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Thumbnail Navigation Strip */}
            {displayImages.length > 1 && (
              <div className="carousel-thumbnails-strip" style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                {displayImages.map((img, idx) => (
                  <div 
                    key={idx}
                    className={`carousel-thumb-wrapper ${activeSlide === idx ? 'active' : ''}`}
                    onClick={() => setActiveSlide(idx)}
                    style={{ width: '70px', height: '90px', border: activeSlide === idx ? '2px solid var(--accent-gold-dark)' : '1px solid var(--accent-gold-light)', cursor: 'pointer', overflow: 'hidden', opacity: activeSlide === idx ? '1' : '0.6', transition: 'var(--transition-fast)' }}
                  >
                    <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                ))}
              </div>
            )}

            <span className="detail-category">{product.categoryLabel} | {product.fabric}</span>
            <h2 className="detail-title">{product.title}</h2>
            <div className="detail-price">₹{product.price.toLocaleString("en-IN")}</div>
            
            <p className="detail-desc">{product.description}</p>
            
            <div className="detail-meta-box">
              <div className="detail-meta-row">
                <span className="detail-meta-label">Product Code:</span>
                <span className="detail-meta-value">{product.code}</span>
              </div>
              <div className="detail-meta-row">
                <span className="detail-meta-label">Fabric Material:</span>
                <span className="detail-meta-value">{product.fabric}</span>
              </div>
              <div className="detail-meta-row">
                <span className="detail-meta-label">Stock Status:</span>
                <span className="detail-meta-value">
                  {product.stock === 0 ? (
                    <span style={{ color: '#d9534f', fontWeight: 'bold' }}>Out of Stock</span>
                  ) : product.stock <= 3 ? (
                    <span style={{ color: 'var(--accent-gold-dark)', fontWeight: 'bold' }}>Only {product.stock} items left!</span>
                  ) : (
                    <span style={{ color: '#7D8C77', fontWeight: 'bold' }}>In Stock ({product.stock} available)</span>
                  )}
                </span>
              </div>
              <div className="detail-meta-row">
                <span className="detail-meta-label">Shipping Area:</span>
                <span className="detail-meta-value">Kerala Districts (Direct Courier)</span>
              </div>
              <div className="detail-meta-row">
                <span className="detail-meta-label">Estimated Delivery:</span>
                <span className="detail-meta-value">2 - 4 Business Days</span>
              </div>
            </div>

            <div className="size-selection-heading">
              <span>Select Size</span>
              <span className="size-guide-link">Kerala Size Chart Standards</span>
            </div>
            
            <div className="size-selector-grid">
              {product.sizes.map(size => {
                const isUnavailable = product.stock === 0;
                return (
                  <button 
                    key={size}
                    className={`size-btn ${selectedSize === size ? 'selected' : ''}`}
                    onClick={() => !isUnavailable && setSelectedSize(size)}
                    title={isUnavailable ? "Out of Stock" : (sizeGuideMap[size] || "")}
                    style={{ 
                      opacity: isUnavailable ? 0.35 : 1, 
                      cursor: isUnavailable ? 'not-allowed' : 'pointer',
                      textDecoration: isUnavailable ? 'line-through' : 'none'
                    }}
                    disabled={isUnavailable}
                  >
                    {size}
                  </button>
                );
              })}
            </div>

            <div className="order-action-box">
              <button 
                className="btn-whatsapp-order" 
                onClick={() => onOrder(product, selectedSize)}
                style={{
                  backgroundColor: product.stock === 0 ? 'var(--text-secondary)' : 'var(--accent-wa)'
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.73-1.45L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.967C16.59 2.022 14.12 1 11.49 1 6.054 1 1.63 5.37 1.626 10.799c-.001 1.704.469 3.371 1.36 4.885l-.993 3.624 3.72-1.002zM18.06 14.92c-.352-.177-2.091-1.03-2.413-1.147-.323-.118-.557-.177-.79.177-.234.354-.903 1.147-1.107 1.382-.204.236-.408.265-.76.088-.352-.177-1.49-.55-2.84-1.758-1.05-.939-1.759-2.1-1.964-2.455-.205-.353-.022-.544.154-.72.158-.158.352-.412.528-.618.176-.206.235-.353.352-.589.118-.235.059-.441-.03-.618-.088-.176-.79-1.902-1.082-2.607-.285-.688-.573-.595-.79-.606-.204-.01-.439-.012-.673-.012-.235 0-.616.088-.938.441-.322.353-1.23 1.205-1.23 2.939 0 1.735 1.26 3.411 1.437 3.646.176.235 2.48 3.788 6.007 5.31.839.362 1.493.578 2.003.74.843.268 1.611.23 2.217.14.677-.1 2.091-.855 2.384-1.679.293-.824.293-1.53.205-1.679-.088-.148-.323-.236-.675-.413z"/>
                </svg>
                <span>{product.stock === 0 ? 'Inquire Availability' : 'Order on WhatsApp'}</span>
              </button>
              <div className="kerala-shipping-note">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                <span>Free delivery across all 14 Kerala districts</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductDrawer;
