import { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from './supabaseClient';

// Import sub-components
import Header from './components/Header';
import Hero from './components/Hero';
import TrustBadges from './components/TrustBadges';
import ProductCard from './components/ProductCard';
import ProductDrawer from './components/ProductDrawer';
import About from './components/About';
import Footer from './components/Footer';
import AdminDashboard from './components/AdminDashboard';
import ContactForm from './components/ContactForm';

// Import local assets
import arabic1Img from './assets/arabic_1.png';
import arabic2Img from './assets/arabic_2.png';
import kurthi1Img from './assets/kurthi_1.png';
import kurthi2Img from './assets/kurthi_2.png';

// Configuration
const WHATSAPP_NUMBER = "919633105505"; // CCXXXXXXXXXX (no plus, spaces or symbols)

// Sizing standard tooltips
const sizeGuideMap = {
  "XS": "Bust 32\"",
  "S": "Bust 34\"",
  "M": "Bust 36\"",
  "L": "Bust 38\"",
  "XL": "Bust 40\"",
  "XXL": "Bust 42\""
};

// Local Mock Product Database (Fallback & Sandbox)
// We provide multiple images in the array so the carousel works instantly on preview!
const MOCK_PRODUCTS = [
  {
    id: 1,
    code: "SK-ARA-01",
    title: "Amani Silk Abaya",
    category: "arabic",
    categoryLabel: "Arabic Dress",
    price: 3499,
    fabric: "Premium Armani Silk",
    images: [arabic1Img, arabic2Img, kurthi1Img],
    description: "A majestic, flowing Arabic Abaya featuring intricate gold embroidery along the collar and sleeves. Perfect for special occasions and festive gatherings, offering an unparalleled level of grace and comfort.",
    sizes: ["S", "M", "L", "XL"],
    stock: 12
  },
  {
    id: 2,
    code: "SK-ARA-02",
    title: "Zahra Embroidered Kaftan",
    category: "arabic",
    categoryLabel: "Arabic Dress",
    price: 3999,
    fabric: "Luxurious Georgette & Zari",
    images: [arabic2Img, arabic1Img],
    description: "A deep royal blue Kaftan styled dress with elaborate gold zari hand-embroidery. Designed with an elegant drape that adjusts beautifully, making it a classic wardrobe piece for celebrations.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    stock: 2
  },
  {
    id: 3,
    code: "SK-KUR-01",
    title: "Malabar Emerald Kurthi",
    category: "kurthis",
    categoryLabel: "Women's Kurthi",
    price: 1899,
    fabric: "Pure Organic Linen",
    images: [kurthi1Img, kurthi2Img],
    description: "An exquisite emerald green Kurthi designed for comfort and poise. Breathable organic linen adorned with minimalist hand-stitch detail. Ideal for formal and casual wear in warm climates.",
    sizes: ["XS", "S", "M", "L", "XL"],
    stock: 0
  },
  {
    id: 4,
    code: "SK-KUR-02",
    title: "Gulnar Pastel Cotton Kurthi",
    category: "kurthis",
    categoryLabel: "Women's Kurthi",
    price: 1699,
    fabric: "Pure Chanderi Cotton",
    images: [kurthi2Img, kurthi1Img],
    description: "A soft, pastel pink Kurthi featuring fine floral neck embroidery and side slits. Crafted from breathable Chanderi cotton, it balances subtle elegance with daily versatility.",
    sizes: ["S", "M", "L", "XL"],
    stock: 5
  }
];

const MOCK_CATEGORIES = [
  { id: 1, slug: 'kurthis', name: "Women's Kurthi" },
  { id: 2, slug: 'arabic', name: "Arabic Dress" }
];

function App() {
  const [products, setProducts] = useState(MOCK_PRODUCTS);
  const [categories, setCategories] = useState(MOCK_CATEGORIES);
  const [loading, setLoading] = useState(true);

  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeProductId, setActiveProductId] = useState(null);
  const [selectedSize, setSelectedSize] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchBarOpen, setSearchBarOpen] = useState(false);

  // Navigation Routing States
  const [isAdminRoute, setIsAdminRoute] = useState(false);

  // Fetch categories from Supabase
  const fetchCategories = async () => {
    if (!isSupabaseConfigured) {
      setCategories(MOCK_CATEGORIES);
      return;
    }
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('id', { ascending: true });
      if (error) throw error;
      if (data && data.length > 0) {
        setCategories(data);
      }
    } catch (err) {
      console.error("Error loading categories:", err.message);
      if (err.message && err.message.includes('JWT expired')) {
        try {
          await supabase.auth.signOut();
          const { data: retryData, error: retryError } = await supabase
            .from('categories')
            .select('*')
            .order('id', { ascending: true });
          if (!retryError && retryData && retryData.length > 0) {
            setCategories(retryData);
            return;
          }
        } catch (retryErr) {
          console.error("Retry load categories failed:", retryErr);
        }
      }
      setCategories(MOCK_CATEGORIES);
    }
  };

  // Fetch products from database
  const fetchProducts = async () => {
    setLoading(true);
    if (!isSupabaseConfigured) {
      setProducts(MOCK_PRODUCTS);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('id', { ascending: false });

      if (error) throw error;

      if (data && data.length > 0) {
        const formatted = data.map(item => ({
          id: item.id,
          code: item.code,
          title: item.title,
          category: item.category,
          categoryLabel: item.category_label,
          price: parseFloat(item.price),
          fabric: item.fabric,
          images: item.images || [], // Map arrays
          description: item.description,
          sizes: item.sizes || [],
          stock: parseInt(item.stock !== undefined && item.stock !== null ? item.stock : 10, 10)
        }));
        setProducts(formatted);
      } else {
        setProducts(MOCK_PRODUCTS);
      }
    } catch (err) {
      console.error("Error reading Supabase catalog:", err.message);
      if (err.message && err.message.includes('JWT expired')) {
        try {
          await supabase.auth.signOut();
          const { data: retryData, error: retryError } = await supabase
            .from('products')
            .select('*')
            .order('id', { ascending: false });
          if (!retryError && retryData && retryData.length > 0) {
            const formatted = retryData.map(item => ({
              id: item.id,
              code: item.code,
              title: item.title,
              category: item.category,
              categoryLabel: item.category_label,
              price: parseFloat(item.price),
              fabric: item.fabric,
              images: item.images || [],
              description: item.description,
              sizes: item.sizes || [],
              stock: parseInt(item.stock !== undefined && item.stock !== null ? item.stock : 10, 10)
            }));
            setProducts(formatted);
            return;
          }
        } catch (retryErr) {
          console.error("Retry load products failed:", retryErr);
        }
      }
      setProducts(MOCK_PRODUCTS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Check if session is expired on mount
    const checkSession = async () => {
      if (isSupabaseConfigured) {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session && session.expires_at && session.expires_at < Date.now() / 1000) {
            await supabase.auth.signOut();
          }
        } catch (e) {
          // ignore
        }
      }
    };
    checkSession();
    fetchCategories();
    fetchProducts();
  }, []);

  // Hash router logic
  useEffect(() => {
    const handleRouting = () => {
      const hash = window.location.hash;

      // Toggle Admin Page View
      setIsAdminRoute(hash === "#admin");

      if (hash.startsWith("#product/")) {
        const id = parseInt(hash.replace("#product/", ""), 10);
        if (!isNaN(id)) {
          const matched = products.find(p => p.id === id);
          if (matched) {
            setActiveProductId(id);
            document.body.style.overflow = "hidden"; // Prevent bg scroll
            return;
          }
        }
      }
      setActiveProductId(null);
      document.body.style.overflow = ""; // Enable bg scroll
    };

    handleRouting();

    window.addEventListener("hashchange", handleRouting);
    return () => window.removeEventListener("hashchange", handleRouting);
  }, [products]);

  // Refresh products list
  const handleRefreshProducts = (newMockList) => {
    if (!isSupabaseConfigured && newMockList) {
      setProducts(newMockList);
    } else {
      fetchProducts();
    }
  };

  // Refresh categories list
  const handleRefreshCategories = (newMockCats) => {
    if (!isSupabaseConfigured && newMockCats) {
      setCategories(newMockCats);
    } else {
      fetchCategories();
    }
  };

  // Update hash when a product card is clicked
  const openProduct = (id) => {
    window.location.hash = `#product/${id}`;
  };

  // Close modal and reset URL hash
  const closeProduct = () => {
    window.location.hash = "shop";
    setSelectedSize("");
  };

  // Filters catalog list
  const filteredProducts = products.filter(product => {
    const matchesCategory = activeCategory === "all" || product.category === activeCategory;
    const matchesSearch = searchQuery === "" ||
      product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.fabric.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Dynamic WhatsApp pre-fill compiler
  const handleWhatsAppOrder = (product, size) => {
    let messageText = "";

    if (product.stock === 0) {
      messageText = `Hi Ayora,\n\nI am interested in your design:\n\n` +
        `*Product:* ${product.title}\n` +
        `*Code:* ${product.code}\n` +
        `*Price:* ₹${product.price.toLocaleString("en-IN")}\n\n` +
        `I see that this product is currently out of stock. Could you please let me know when it will be restocked or if I can place a pre-order?\n\n` +
        `Product Link: ${window.location.origin}${window.location.pathname}#product/${product.id}\n\n` +
        `Thank you!`;
    } else {
      messageText = `Hi Ayora,\n\nI would like to order the following design:\n\n` +
        `*Product:* ${product.title}\n` +
        `*Code:* ${product.code}\n` +
        `*Price:* ₹${product.price.toLocaleString("en-IN")}\n`;

      if (size) {
        messageText += `*Selected Size:* ${size}\n`;
      } else {
        messageText += `*Selected Size:* (Not specified yet, need help with sizing)\n`;
      }

      messageText += `*Delivery Target:* Kerala, India\n\n`;
      messageText += `Product Link: ${window.location.origin}${window.location.pathname}#product/${product.id}\n\n`;
      messageText += `Please confirm availability and share details for shipping address. Thank you!`;
    }

    const finalUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(messageText)}`;
    window.open(finalUrl, "_blank");
  };

  const handleQuickWhatsAppOrder = (product) => {
    const messageText = `Hi Ayora, I want to order this product:\n\n` +
      `Product Name: ${product.title}\n` +
      `Product Code: ${product.code}\n` +
      `Price: ₹${product.price.toLocaleString("en-IN")}\n` +
      `Delivery Region: Kerala\n\n` +
      `Link: ${window.location.origin}${window.location.pathname}#product/${product.id}\n\n` +
      `Please share color availability and sizing information.`;

    const finalUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(messageText)}`;
    window.open(finalUrl, "_blank");
  };

  const activeProduct = products.find(p => p.id === activeProductId);

  // Renders the Admin panel separately if route matches
  if (isAdminRoute) {
    return (
      <AdminDashboard 
        products={products}
        onRefreshProducts={handleRefreshProducts}
        categories={categories}
        onRefreshCategories={handleRefreshCategories}
      />
    );
  }

  return (
    <>
      {/* Header Navigation Component */}
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        searchBarOpen={searchBarOpen}
        setSearchBarOpen={setSearchBarOpen}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        setActiveCategory={setActiveCategory}
      />

      {/* Main Content */}
      <main>
        {/* Hero Section Component */}
        <Hero />

        {/* Premium Trust Badges Component */}
        <TrustBadges />

        {/* Sandbox Indicator Banner */}
        {!isSupabaseConfigured && (
          <div className="sandbox-indicator" style={{ backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid rgba(197, 168, 128, 0.15)', padding: '0.5rem 1rem', textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            ⚙️ Running in Sandbox Mode. Connect Supabase by configuring your <code>.env.local</code> settings. Visit <a href="#admin" style={{ textDecoration: 'underline', fontWeight: '600' }}>Admin Login</a> to manage sandbox listings.
          </div>
        )}

        {/* Shop Section */}
        <section id="shop" className="shop-section">
          <div className="shop-header">
            <span className="shop-subtitle">Curated Collection</span>
            <h2 className="shop-title">Exquisite Garments</h2>
            <div className="filter-controls">
              <div className="category-pills">
                <button className={`pill ${activeCategory === 'all' ? 'active' : ''}`} onClick={() => setActiveCategory("all")}>All Designs</button>
                {categories.map(cat => (
                  <button
                    key={cat.slug}
                    className={`pill ${activeCategory === cat.slug ? 'active' : ''}`}
                    onClick={() => setActiveCategory(cat.slug)}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Active Search Status */}
          {searchQuery && (
            <div className="search-status-bar">
              <span>Showing search results for "<strong>{searchQuery}</strong>"</span>
              <button className="clear-search-link" onClick={() => setSearchQuery("")}>Reset Search</button>
            </div>
          )}

          {/* Product Grid */}
          <div className="product-grid">
            {loading ? (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '4rem' }}>Loading designs...</div>
            ) : filteredProducts.length > 0 ? (
              filteredProducts.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onOpen={openProduct}
                  onQuickOrder={handleQuickWhatsAppOrder}
                />
              ))
            ) : (
              <div className="no-products-message">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" style={{ color: "var(--accent-gold-dark)", marginBottom: "1rem" }}><circle cx="12" cy="12" r="10"></circle><line x1="8" y1="12" x2="16" y2="12"></line></svg>
                <p style={{ fontSize: "1.1rem", fontFamily: "var(--font-heading)", marginBottom: "0.5rem" }}>No Designs Found</p>
                <p style={{ fontSize: "0.9rem", opacity: 0.7 }}>Try searching for other fabrics or categories, or clear the search filters.</p>
              </div>
            )}
          </div>
        </section>

        {/* About Section Component */}
        <About />

        {/* Contact Form Section */}
        <ContactForm />
      </main>

      {/* Product Details Drawer Component */}
      <ProductDrawer
        product={activeProduct}
        isOpen={!!activeProduct}
        onClose={closeProduct}
        selectedSize={selectedSize}
        setSelectedSize={setSelectedSize}
        onOrder={handleWhatsAppOrder}
        sizeGuideMap={sizeGuideMap}
      />

      {/* Footer Component */}
      <Footer setActiveCategory={setActiveCategory} categories={categories} />

      {/* Floating WhatsApp Widget */}
      <a
        href="https://wa.me/919633105505?text=Hi%20Ayora%2C%20I'm%20visiting%20your%20website%20and%20need%20assistance%20with%20sizing%20and%20designs."
        className="whatsapp-floating-widget"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.73-1.45L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.967C16.59 2.022 14.12 1 11.49 1 6.054 1 1.63 5.37 1.626 10.799c-.001 1.704.469 3.371 1.36 4.885l-.993 3.624 3.72-1.002zM18.06 14.92c-.352-.177-2.091-1.03-2.413-1.147-.323-.118-.557-.177-.79.177-.234.354-.903 1.147-1.107 1.382-.204.236-.408.265-.76.088-.352-.177-1.49-.55-2.84-1.758-1.05-.939-1.759-2.1-1.964-2.455-.205-.353-.022-.544.154-.72.158-.158.352-.412.528-.618.176-.206.235-.353.352-.589.118-.235.059-.441-.03-.618-.088-.176-.79-1.902-1.082-2.607-.285-.688-.573-.595-.79-.606-.204-.01-.439-.012-.673-.012-.235 0-.616.088-.938.441-.322.353-1.23 1.205-1.23 2.939 0 1.735 1.26 3.411 1.437 3.646.176.235 2.48 3.788 6.007 5.31.839.362 1.493.578 2.003.74.843.268 1.611.23 2.217.14.677-.1 2.091-.855 2.384-1.679.293-.824.293-1.53.205-1.679-.088-.148-.323-.236-.675-.413z" /></svg>
        <span className="widget-tooltip">Ordering in Kerala? Let's Chat!</span>
      </a>
    </>
  );
}

export default App;
