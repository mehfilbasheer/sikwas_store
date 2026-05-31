import React, { useState } from 'react';
import { supabase, isSupabaseConfigured } from '../supabaseClient';

function ContactForm() {
  const [formData, setFormData] = useState({
    name: '',
    whatsapp: '',
    email: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    if (!formData.name || !formData.whatsapp || !formData.email || !formData.message) {
      setError('Please fill out all fields.');
      setLoading(false);
      return;
    }

    if (isSupabaseConfigured) {
      try {
        const { error: insertError } = await supabase
          .from('inquiries')
          .insert([formData]);

        if (insertError) throw insertError;
        setSuccess(true);
        setFormData({ name: '', whatsapp: '', email: '', message: '' });
      } catch (err) {
        if (err.message && err.message.includes('JWT expired')) {
          try {
            await supabase.auth.signOut();
            // Retry the insert once without auth token
            const { error: retryError } = await supabase
              .from('inquiries')
              .insert([formData]);
            if (retryError) throw retryError;
            setSuccess(true);
            setFormData({ name: '', whatsapp: '', email: '', message: '' });
          } catch (retryErr) {
            setError(retryErr.message || 'Failed to submit inquiry. Please try again.');
          }
        } else {
          setError(err.message || 'Failed to submit inquiry. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    } else {
      // Sandbox mode: Save to localStorage
      try {
        const existing = localStorage.getItem('ayora_mock_inquiries');
        const list = existing ? JSON.parse(existing) : [];
        const newInquiry = {
          id: Date.now(),
          created_at: new Date().toISOString(),
          ...formData,
          status: 'new'
        };
        list.unshift(newInquiry);
        localStorage.setItem('ayora_mock_inquiries', JSON.stringify(list));

        // Trigger custom event to sync admin panel if open in same window
        window.dispatchEvent(new Event('ayora_mock_inquiries_updated'));

        setSuccess(true);
        setFormData({ name: '', whatsapp: '', email: '', message: '' });
      } catch (err) {
        setError('Failed to save sandbox inquiry.');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <section id="contact-form-section" className="contact-form-section">
      <div className="contact-form-container">
        <div className="contact-form-info">
          <span className="contact-form-subtitle">Get in Touch</span>
          <h2 className="contact-form-title">Have a Query?</h2>
          <p className="contact-form-desc">
            Want customized sizing, color variations, or special designs? Fill out this quick form, and our stylists will reach out directly to your WhatsApp.
          </p>
          <div className="contact-info-list">
            <div className="contact-info-item">
              <span className="info-label">Response Time</span>
              <span className="info-value">Within 2 to 4 Hours</span>
            </div>
            <div className="contact-info-item">
              <span className="info-label">Boutique Location</span>
              <span className="info-value">Cochin, Kerala</span>
            </div>
          </div>
        </div>

        <div className="contact-form-card">
          {success && (
            <div className="contact-success-box">
              <h3>Thank You!</h3>
              <p>Your inquiry has been submitted. Our stylists will reach out to you via WhatsApp shortly.</p>
              <button className="btn btn-primary" onClick={() => setSuccess(false)} style={{ marginTop: '1rem', padding: '0.6rem 1.5rem' }}>Send Another Query</button>
            </div>
          )}

          {!success && (
            <form onSubmit={handleSubmit} className="contact-inputs-form">
              {error && <div className="contact-error-box">{error}</div>}
              
              <div className="contact-form-group">
                <label htmlFor="contact-name">Your Full Name *</label>
                <input
                  type="text"
                  id="contact-name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Anjali Nair"
                  required
                />
              </div>

              <div className="contact-form-row">
                <div className="contact-form-group">
                  <label htmlFor="contact-whatsapp">WhatsApp Number *</label>
                  <input
                    type="tel"
                    id="contact-whatsapp"
                    name="whatsapp"
                    value={formData.whatsapp}
                    onChange={handleChange}
                    placeholder="e.g. 919633105505"
                    required
                  />
                </div>

                <div className="contact-form-group">
                  <label htmlFor="contact-email">Email Address *</label>
                  <input
                    type="email"
                    id="contact-email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="e.g. anjali@example.com"
                    required
                  />
                </div>
              </div>

              <div className="contact-form-group">
                <label htmlFor="contact-message">What are you looking for? *</label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows="4"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Ask us about kurthis, abayas, sizing customization, or shipping..."
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary submit-contact-btn" disabled={loading}>
                {loading ? 'Submitting Inquiry...' : 'Submit Inquiry'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

export default ContactForm;
