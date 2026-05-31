import React, { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../supabaseClient';

function AdminDashboard({ 
  products, 
  onRefreshProducts, 
  categories, 
  onRefreshCategories 
}) {
  const [sessionUser, setSessionUser] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  
  // CRUD states
  const [dashboardProducts, setDashboardProducts] = useState(products);
  const [activeTab, setActiveTab] = useState('list'); // 'list', 'add', 'categories', 'edit'
  const [editingProduct, setEditingProduct] = useState(null);
  
  const [uploadLoading, setUploadLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState({ text: '', type: '' });
  const [inquiries, setInquiries] = useState([]);
  const [inquiriesLoading, setInquiriesLoading] = useState(false);

  // Form states (Add/Edit)
  const [formData, setFormData] = useState({
    title: '',
    code: '',
    price: '',
    category: '', 
    category_label: '',
    fabric: '',
    description: '',
    images: [], // Multiple images array
    sizes: ['S', 'M', 'L'],
    stock: 10
  });

  // Category Form State
  const [newCat, setNewCat] = useState({ name: '', slug: '' });

  // Sync products list
  useEffect(() => {
    setDashboardProducts(products);
  }, [products]);

  // Set default category slug
  useEffect(() => {
    if (categories && categories.length > 0 && !formData.category) {
      setFormData(prev => ({
        ...prev,
        category: categories[0].slug,
        category_label: categories[0].name
      }));
    }
  }, [categories]);

  // Session handler
  useEffect(() => {
    if (!isSupabaseConfigured) {
      const mockSession = localStorage.getItem('sikwas_mock_session');
      if (mockSession) {
        setSessionUser({ email: 'superadmin@sikwas.com' });
      }
      return;
    }

    supabase.auth.getUser().then(({ data: { user } }) => {
      setSessionUser(user);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessionUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Inquiries fetcher
  const fetchInquiries = async () => {
    if (!isSupabaseConfigured) {
      const existing = localStorage.getItem('sikwas_mock_inquiries');
      setInquiries(existing ? JSON.parse(existing) : []);
      return;
    }
    setInquiriesLoading(true);
    try {
      const { data, error } = await supabase
        .from('inquiries')
        .select('*')
        .order('id', { ascending: false });
      if (error) throw error;
      setInquiries(data || []);
    } catch (err) {
      console.error("Error loading inquiries:", err.message);
    } finally {
      setInquiriesLoading(false);
    }
  };

  const handleDeleteInquiry = async (id) => {
    if (!window.confirm('Are you sure you want to delete this customer inquiry?')) return;
    if (!isSupabaseConfigured) {
      const existing = localStorage.getItem('sikwas_mock_inquiries');
      const list = existing ? JSON.parse(existing) : [];
      const updated = list.filter(item => item.id !== id);
      localStorage.setItem('sikwas_mock_inquiries', JSON.stringify(updated));
      setInquiries(updated);
      triggerToast('Inquiry deleted.');
      return;
    }
    try {
      const { error } = await supabase
        .from('inquiries')
        .delete()
        .eq('id', id);
      if (error) throw error;
      triggerToast('Inquiry deleted.');
      fetchInquiries();
    } catch (err) {
      triggerToast(err.message || 'Database error', 'error');
    }
  };

  useEffect(() => {
    if (sessionUser) {
      fetchInquiries();
    }
  }, [sessionUser, activeTab]);

  useEffect(() => {
    const handleMockSync = () => {
      if (!isSupabaseConfigured) {
        fetchInquiries();
      }
    };
    window.addEventListener('sikwas_mock_inquiries_updated', handleMockSync);
    return () => window.removeEventListener('sikwas_mock_inquiries_updated', handleMockSync);
  }, []);

  const triggerToast = (text, type = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage({ text: '', type: '' }), 4000);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');

    if (email !== 'superadmin@sikwas.com') {
      setAuthError('Access Denied. Only the Superadmin can access this console.');
      setAuthLoading(false);
      return;
    }

    if (!isSupabaseConfigured) {
      if (password === 'superadmin123') {
        localStorage.setItem('sikwas_mock_session', 'true');
        setSessionUser({ email: 'superadmin@sikwas.com' });
        triggerToast('Sandbox Superadmin verified.');
      } else {
        setAuthError('Incorrect sandbox password. Enter "superadmin123".');
      }
      setAuthLoading(false);
      return;
    }

    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      triggerToast('Superadmin authenticated.');
    } catch (err) {
      setAuthError(err.message || 'Verification failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (!isSupabaseConfigured) {
      localStorage.removeItem('sikwas_mock_session');
      setSessionUser(null);
      triggerToast('Sandbox session cleared.');
      return;
    }
    await supabase.auth.signOut();
    triggerToast('Session closed.');
  };

  // Multiple Image Upload (Loop file selector uploads to bucket)
  const handleMultipleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    // Check for HEIC/HEIF files to prevent broken rendering
    const hasHeic = files.some(file => 
      file.name.toLowerCase().endsWith('.heic') || 
      file.name.toLowerCase().endsWith('.heif') ||
      file.type === 'image/heic' ||
      file.type === 'image/heif'
    );

    if (hasHeic) {
      triggerToast('HEIC images are not supported by web browsers. Please upload JPG, JPEG, PNG, or WebP.', 'error');
      e.target.value = '';
      return;
    }

    setUploadLoading(true);
    const uploadedUrls = [];

    if (!isSupabaseConfigured) {
      // Sandbox: read files as local Base64 urls asynchronously
      try {
        const filePromises = files.map(file => {
          return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.readAsDataURL(file);
          });
        });
        
        const base64Results = await Promise.all(filePromises);
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, ...base64Results]
        }));
        triggerToast(`${files.length} Sandbox images loaded!`);
      } catch (err) {
        triggerToast('Error loading local sandbox files.', 'error');
      } finally {
        setUploadLoading(false);
      }
      return;
    }

    try {
      for (const file of files) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${fileExt}`;
        const filePath = `public/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('product-images')
          .getPublicUrl(filePath);

        uploadedUrls.push(publicUrl);
      }

      setFormData(prev => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls]
      }));
      triggerToast(`Uploaded ${files.length} images to Supabase Storage!`);
    } catch (err) {
      console.error("Supabase Storage upload error:", err);
      triggerToast(`Upload failed: ${err.message || 'Unknown error'}`, 'error');
    } finally {
      setUploadLoading(false);
    }
  };

  // Remove specific image index from current edit list
  const handleRemoveImage = (indexToRemove) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== indexToRemove)
    }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const updated = { ...prev, [name]: value };
      if (name === 'category') {
        const catObj = categories.find(c => c.slug === value);
        updated.category_label = catObj ? catObj.name : value;
      }
      return updated;
    });
  };

  const handleSizeToggle = (size) => {
    setFormData(prev => {
      const currentSizes = prev.sizes || [];
      const sizes = currentSizes.includes(size)
        ? currentSizes.filter(s => s !== size)
        : [...currentSizes, size];
      return { ...prev, sizes };
    });
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    
    if (!formData.title || !formData.code || !formData.price || formData.images.length === 0) {
      triggerToast('Please fill all required fields, including at least one image.', 'error');
      return;
    }

    const priceNum = parseFloat(formData.price);
    const newProduct = {
      title: formData.title,
      code: formData.code,
      price: priceNum,
      category: formData.category || (categories[0]?.slug),
      category_label: formData.category_label || (categories[0]?.name),
      fabric: formData.fabric,
      description: formData.description,
      images: formData.images,
      sizes: formData.sizes,
      stock: parseInt(formData.stock !== undefined && formData.stock !== '' ? formData.stock : 10, 10)
    };

    if (!isSupabaseConfigured) {
      const mockId = dashboardProducts.length > 0 ? Math.max(...dashboardProducts.map(p => p.id)) + 1 : 1;
      const createdItem = { id: mockId, ...newProduct, categoryLabel: newProduct.category_label };
      const updatedList = [createdItem, ...dashboardProducts];
      setDashboardProducts(updatedList);
      onRefreshProducts(updatedList);
      
      resetForm();
      setActiveTab('list');
      triggerToast('Sandbox Design cataloged successfully!');
      return;
    }

    try {
      const { error } = await supabase.from('products').insert([newProduct]);
      if (error) throw error;
      
      triggerToast('Product saved in database successfully!');
      resetForm();
      setActiveTab('list');
      onRefreshProducts();
    } catch (err) {
      triggerToast(err.message || 'Database error', 'error');
    }
  };

  const startEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      title: product.title,
      code: product.code,
      price: product.price,
      category: product.category,
      category_label: product.categoryLabel || product.category_label,
      fabric: product.fabric,
      description: product.description,
      images: product.images || [],
      sizes: product.sizes || [],
      stock: product.stock !== undefined && product.stock !== null ? product.stock : 10
    });
    setActiveTab('edit');
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.code || !formData.price || formData.images.length === 0) {
      triggerToast('Please fill all required fields, including at least one image.', 'error');
      return;
    }

    const priceNum = parseFloat(formData.price);
    const updatedFields = {
      title: formData.title,
      code: formData.code,
      price: priceNum,
      category: formData.category,
      category_label: formData.category_label,
      fabric: formData.fabric,
      description: formData.description,
      images: formData.images,
      sizes: formData.sizes,
      stock: parseInt(formData.stock !== undefined && formData.stock !== '' ? formData.stock : 10, 10)
    };

    if (!isSupabaseConfigured) {
      const updatedList = dashboardProducts.map(p => 
        p.id === editingProduct.id ? { ...p, ...updatedFields, categoryLabel: formData.category_label } : p
      );
      setDashboardProducts(updatedList);
      onRefreshProducts(updatedList);
      
      resetForm();
      setActiveTab('list');
      triggerToast('Sandbox Design updated!');
      return;
    }

    try {
      const { error } = await supabase
        .from('products')
        .update(updatedFields)
        .eq('id', editingProduct.id);
        
      if (error) throw error;
      
      triggerToast('Product saved in database successfully!');
      resetForm();
      setActiveTab('list');
      onRefreshProducts();
    } catch (err) {
      triggerToast(err.message || 'Database error', 'error');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this design?')) return;

    if (!isSupabaseConfigured) {
      const updatedList = dashboardProducts.filter(p => p.id !== id);
      setDashboardProducts(updatedList);
      onRefreshProducts(updatedList);
      triggerToast('Product removed.');
      return;
    }

    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);
        
      if (error) throw error;
      
      triggerToast('Product deleted from database.');
      onRefreshProducts();
    } catch (err) {
      triggerToast(err.message || 'Database error', 'error');
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCat.name || !newCat.slug) {
      triggerToast('Please fill all category inputs.', 'error');
      return;
    }

    const cleanSlug = newCat.slug.toLowerCase().replace(/[^a-z0-9]/g, '-');
    const categoryData = { name: newCat.name, slug: cleanSlug };

    if (!isSupabaseConfigured) {
      const mockId = categories.length > 0 ? Math.max(...categories.map(c => c.id || 0)) + 1 : 1;
      const updated = [...categories, { id: mockId, ...categoryData }];
      onRefreshCategories(updated);
      setNewCat({ name: '', slug: '' });
      triggerToast('Sandbox Category created.');
      return;
    }

    try {
      const { error } = await supabase.from('categories').insert([categoryData]);
      if (error) throw error;
      
      triggerToast('Category saved in database!');
      setNewCat({ name: '', slug: '' });
      onRefreshCategories();
    } catch (err) {
      triggerToast(err.message || 'Error inserting category', 'error');
    }
  };

  const handleDeleteCategory = async (slug) => {
    if (!window.confirm('Deleting a category will impact designs referencing it. Continue?')) return;

    if (!isSupabaseConfigured) {
      const updated = categories.filter(c => c.slug !== slug);
      onRefreshCategories(updated);
      triggerToast('Category removed.');
      return;
    }

    try {
      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('slug', slug);

      if (error) throw error;

      triggerToast('Category deleted.');
      onRefreshCategories();
    } catch (err) {
      triggerToast('Ensure no designs are currently referencing this category.', 'error');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      code: '',
      price: '',
      category: categories[0]?.slug || '',
      category_label: categories[0]?.name || '',
      fabric: '',
      description: '',
      images: [],
      sizes: ['S', 'M', 'L'],
      stock: 10
    });
    setEditingProduct(null);
  };

  // Center alignment refined login screen
  if (!sessionUser) {
    return (
      <section className="admin-login-section">
        <div className="login-card-container">
          <h2 className="login-card-title">SIKWAS BOUTIQUE</h2>
          <span className="login-card-subtitle" style={{ display: 'block', textTransform: 'uppercase', fontSize: '0.7rem', color: 'var(--accent-gold-dark)', letterSpacing: '0.25em', textAlign: 'center', marginBottom: '2rem', fontWeight: '600' }}>Superadmin Portal</span>
          
          <div className="sandbox-alert-box" style={{ padding: '1rem', backgroundColor: '#FAF8F5', border: '1px solid var(--accent-gold-light)', fontSize: '0.85rem', marginBottom: '2rem', borderLeft: '4px solid var(--accent-gold-dark)', lineHeight: '1.6' }}>
            <span style={{ fontWeight: '600', display: 'block', marginBottom: '0.25rem', color: 'var(--text-primary)' }}>Console Authorization</span>
            Superadmin Email: <code style={{ color: 'var(--accent-gold-dark)', fontWeight: '600' }}>superadmin@sikwas.com</code><br />
            Password: <code>{!isSupabaseConfigured ? 'superadmin123' : '(Use the password you chose during Supabase setup)'}</code>
          </div>

          {authError && <div className="error-alert-box" style={{ color: '#d9534f', fontSize: '0.85rem', marginBottom: '1.5rem', borderLeft: '3px solid #d9534f', paddingLeft: '0.5rem' }}>{authError}</div>}

          <form onSubmit={handleLogin} className="login-form">
            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label htmlFor="email">Email Address</label>
              <input 
                type="email" 
                id="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="superadmin@sikwas.com" 
                style={{ borderBottom: '1px solid var(--accent-gold-light)', borderRadius: '0' }}
                required
              />
            </div>
            <div className="form-group" style={{ marginBottom: '2rem' }}>
              <label htmlFor="password">Password</label>
              <input 
                type="password" 
                id="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" 
                style={{ borderBottom: '1px solid var(--accent-gold-light)', borderRadius: '0' }}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1.1rem', letterSpacing: '0.2em' }} disabled={authLoading}>
              {authLoading ? 'Verifying...' : 'Access Dashboard'}
            </button>
          </form>
          <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <a href="#" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textDecoration: 'underline', letterSpacing: '0.05em' }}>
              ← Return to Boutique Store
            </a>
          </div>
        </div>
      </section>
    );
  }

  // Sidebar based Console Layout
  return (
    <div className="admin-layout">
      {toastMessage.text && (
        <div className={`toast-alert ${toastMessage.type === 'error' ? 'error' : 'success'}`}>
          {toastMessage.text}
        </div>
      )}
      
      {/* Sidebar Navigation */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">SIKWAS</div>
        <div className="admin-sidebar-status">
          Superadmin Mode
          {!isSupabaseConfigured && <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--accent-gold)' }}>(Sandbox Sandbox)</span>}
        </div>

        <nav className="admin-sidebar-menu">
          <button 
            className={`admin-menu-item ${activeTab === 'list' ? 'active' : ''}`}
            onClick={() => { setActiveTab('list'); resetForm(); }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="9"></rect><rect x="14" y="3" width="7" height="5"></rect><rect x="14" y="12" width="7" height="9"></rect><rect x="3" y="16" width="7" height="5"></rect></svg>
            <span>Catalog List</span>
          </button>
          <button 
            className={`admin-menu-item ${activeTab === 'add' || activeTab === 'edit' ? 'active' : ''}`}
            onClick={() => { setActiveTab('add'); resetForm(); }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            <span>Add New Design</span>
          </button>
          <button 
            className={`admin-menu-item ${activeTab === 'categories' ? 'active' : ''}`}
            onClick={() => { setActiveTab('categories'); }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
            <span>Manage Categories</span>
          </button>
          <button 
            className={`admin-menu-item ${activeTab === 'inquiries' ? 'active' : ''}`}
            onClick={() => { setActiveTab('inquiries'); }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
            <span>Customer Inquiries</span>
          </button>
          <a 
            href="#" 
            className="admin-menu-item"
            style={{ marginTop: 'auto', display: 'flex', alignItems: 'center' }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
            <span>View Storefront</span>
          </a>
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-user-info" title={sessionUser.email}>
            {sessionUser.email}
          </div>
          <button className="admin-logout-btn" onClick={handleLogout}>
            Logout Dashboard
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="admin-content">
        
        {/* Tab 1: Catalog List */}
        {activeTab === 'list' && (
          <div className="admin-card">
            <h2 className="admin-card-header">Designs Catalog</h2>
            <div style={{ overflowX: 'auto' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Title</th>
                    <th>Code</th>
                    <th>Category</th>
                    <th>Fabric</th>
                    <th>Price</th>
                    <th>Sizes</th>
                    <th>Stock</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardProducts.map(product => (
                    <tr key={product.id}>
                      <td>
                        <img 
                          src={product.images && product.images.length > 0 ? product.images[0] : 'assets/hero.png'} 
                          alt="" 
                          style={{ width: '50px', height: '65px', objectFit: 'cover' }} 
                        />
                      </td>
                      <td style={{ fontWeight: '500' }}>{product.title}</td>
                      <td style={{ fontFamily: 'monospace', color: 'var(--text-secondary)' }}>{product.code}</td>
                      <td>{product.categoryLabel || product.category_label}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{product.fabric}</td>
                      <td style={{ fontWeight: '600', color: 'var(--accent-gold-dark)' }}>₹{product.price.toLocaleString("en-IN")}</td>
                      <td>{product.sizes.join(', ')}</td>
                      <td>
                        {product.stock === 0 ? (
                          <span className="admin-stock-badge stock-out">Out of Stock</span>
                        ) : product.stock <= 3 ? (
                          <span className="admin-stock-badge stock-low">{product.stock} Left</span>
                        ) : (
                          <span className="admin-stock-badge stock-in">{product.stock} Units</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button onClick={() => startEdit(product)} style={{ color: 'var(--accent-gold-dark)', marginRight: '1.25rem' }}>Edit</button>
                        <button onClick={() => handleDeleteProduct(product.id)} style={{ color: '#d9534f' }}>Delete</button>
                      </td>
                    </tr>
                  ))}
                  {dashboardProducts.length === 0 && (
                    <tr>
                      <td colSpan="9" style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--text-muted)' }}>
                        No designs currently cataloged. Click "Add New Design" to upload.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Add or Edit Form */}
        {(activeTab === 'add' || activeTab === 'edit') && (
          <div className="admin-card">
            <h2 className="admin-card-header">
              {activeTab === 'edit' ? 'Update Design Settings' : 'Create Product Entry'}
            </h2>
            <form onSubmit={activeTab === 'edit' ? handleUpdateProduct : handleAddProduct} className="admin-grid-form">
              
              <div className="form-group">
                <label>Design Name / Title *</label>
                <input 
                  type="text" 
                  name="title" 
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="e.g. Malabar Emerald Kurthi"
                  required
                />
              </div>

              <div className="form-group">
                <label>Product Catalog Code *</label>
                <input 
                  type="text" 
                  name="code" 
                  value={formData.code}
                  onChange={handleInputChange}
                  placeholder="e.g. SK-KUR-01"
                  required
                />
              </div>

              <div className="form-group">
                <label>Selling Price (INR) *</label>
                <input 
                  type="number" 
                  name="price" 
                  value={formData.price}
                  onChange={handleInputChange}
                  placeholder="e.g. 1899"
                  required
                />
              </div>

              <div className="form-group">
                <label>Category *</label>
                <select name="category" value={formData.category} onChange={handleInputChange}>
                  {categories.map(cat => (
                    <option key={cat.slug} value={cat.slug}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Inventory Stock *</label>
                <input 
                  type="number" 
                  name="stock" 
                  min="0"
                  value={formData.stock !== undefined ? formData.stock : ''}
                  onChange={handleInputChange}
                  placeholder="e.g. 10"
                  required
                />
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Fabric material specification *</label>
                <input 
                  type="text" 
                  name="fabric" 
                  value={formData.fabric}
                  onChange={handleInputChange}
                  placeholder="e.g. Pure Organic Linen"
                  required
                />
              </div>

              {/* Multiple Images Selector */}
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Product Display Images (Upload one or more) *</label>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
                  <input 
                    type="file" 
                    multiple
                    accept="image/jpeg, image/jpg, image/png, image/webp" 
                    onChange={handleMultipleImageUpload}
                    style={{ border: 'none', padding: '0', fontSize: '0.85rem' }}
                  />
                  {uploadLoading && <span style={{ fontSize: '0.8rem', color: 'var(--accent-gold-dark)' }}>Uploading media...</span>}
                </div>

                {/* Thumbnails grid in form with delete button */}
                {formData.images.length > 0 && (
                  <div className="form-images-preview-grid" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '1rem', border: '1px dashed var(--accent-gold-light)', padding: '1rem', backgroundColor: 'var(--bg-primary)' }}>
                    {formData.images.map((imgUrl, idx) => (
                      <div 
                        key={idx} 
                        className="uploaded-image-preview-wrapper"
                        style={{ position: 'relative', width: '80px', height: '100px', border: '1px solid var(--accent-gold-light)', borderRadius: '2px', overflow: 'hidden' }}
                      >
                        <img src={imgUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <button 
                          type="button" 
                          onClick={() => handleRemoveImage(idx)}
                          style={{ position: 'absolute', top: '2px', right: '2px', backgroundColor: 'rgba(217,83,79,0.85)', color: 'white', border: 'none', width: '18px', height: '18px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 'bold', cursor: 'pointer' }}
                          title="Remove image"
                        >
                          &times;
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Product Description *</label>
                <textarea 
                  name="description" 
                  rows="4" 
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe fabric drapes, embroidery work, fit standard, styling ideas..."
                  required
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--accent-gold-light)', outline: 'none', fontFamily: 'var(--font-body)', fontSize: '0.95rem' }}
                />
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', marginBottom: '0.75rem' }}>Available Sizes</label>
                <div style={{ display: 'flex', gap: '1.5rem' }}>
                  {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map(size => (
                    <label key={size} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem' }}>
                      <input 
                        type="checkbox" 
                        checked={formData.sizes ? formData.sizes.includes(size) : false}
                        onChange={() => handleSizeToggle(size)}
                        style={{ width: '16px', height: '16px', accentColor: 'var(--accent-gold-dark)' }}
                      />
                      <span>{size}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary" disabled={uploadLoading}>
                  {activeTab === 'edit' ? 'Save Changes' : 'Publish Design'}
                </button>
                <button 
                  type="button" 
                  className="btn" 
                  onClick={() => { setActiveTab('list'); resetForm(); }}
                  style={{ border: '1px solid var(--accent-gold-light)' }}
                >
                  Cancel
                </button>
              </div>

            </form>
          </div>
        )}

        {/* Tab 3: Manage Categories */}
        {activeTab === 'categories' && (
          <div className="admin-categories-split">
            <div className="admin-card">
              <h2 className="admin-card-header">Active Shop Categories</h2>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Category Name</th>
                    <th>Slug (Filter Key)</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map(cat => (
                    <tr key={cat.slug}>
                      <td style={{ fontWeight: '500' }}>{cat.name}</td>
                      <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>{cat.slug}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button 
                          onClick={() => handleDeleteCategory(cat.slug)} 
                          style={{ color: '#d9534f', fontSize: '0.8rem', fontWeight: '600' }}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="admin-card">
              <h2 className="admin-card-header">Add Category</h2>
              <form onSubmit={handleAddCategory}>
                <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                  <label>Category Label Name *</label>
                  <input 
                    type="text" 
                    value={newCat.name} 
                    onChange={(e) => setNewCat(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g. Abaya &amp; Kaftan" 
                    required 
                  />
                </div>
                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                  <label>Unique slug *</label>
                  <input 
                    type="text" 
                    value={newCat.slug} 
                    onChange={(e) => setNewCat(prev => ({ ...prev, slug: e.target.value }))}
                    placeholder="e.g. abaya-kaftan" 
                    required 
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  Create Category
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Tab 4: Customer Inquiries */}
        {activeTab === 'inquiries' && (
          <div className="admin-card">
            <h2 className="admin-card-header">Customer Inquiries</h2>
            <div style={{ overflowX: 'auto' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Customer Name</th>
                    <th>WhatsApp Link</th>
                    <th>Email Address</th>
                    <th>Message Inquiry</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {inquiries.map(inq => {
                    const cleanPhone = inq.whatsapp.replace(/[^0-9]/g, '');
                    const replyText = `Hi ${inq.name}, this is Sikwas Boutique. We received your query: "${inq.message}". Let's discuss!`;
                    const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(replyText)}`;
                    
                    return (
                      <tr key={inq.id}>
                        <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                          {new Date(inq.created_at).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </td>
                        <td style={{ fontWeight: '500', whiteSpace: 'nowrap' }}>{inq.name}</td>
                        <td>
                          <a 
                            href={waUrl} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            style={{ color: 'var(--accent-wa)', fontWeight: '600', textDecoration: 'underline', whiteSpace: 'nowrap' }}
                          >
                            Chat: {inq.whatsapp}
                          </a>
                        </td>
                        <td>
                          <a href={`mailto:${inq.email}`} style={{ textDecoration: 'underline', color: 'var(--accent-gold-dark)', whiteSpace: 'nowrap' }}>
                            {inq.email}
                          </a>
                        </td>
                        <td style={{ minWidth: '250px', whiteSpace: 'normal', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                          {inq.message}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button onClick={() => handleDeleteInquiry(inq.id)} style={{ color: '#d9534f', fontWeight: '600' }}>
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {inquiries.length === 0 && (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--text-muted)' }}>
                        No customer inquiries currently logged.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

export default AdminDashboard;
