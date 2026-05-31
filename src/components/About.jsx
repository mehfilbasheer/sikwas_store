import React from 'react';
import kurthi1Img from '../assets/kurthi_1.png';
import arabic1Img from '../assets/arabic_1.png';

function About() {
  return (
    <section id="about" className="about-section">
      <div className="about-container">
        <div className="about-content">
          <span className="about-subtitle">The Sikwas Vision</span>
          <h2 className="about-title">Timeless Grace for the Modern Woman</h2>
          <p>Sikwas was founded on the philosophy of blending cultural elegance with modern minimalistic style. Inspired by the rich traditions of the Arabian peninsula and the classic poise of contemporary Indian wear, we create stunning Kaftans, Abayas, and everyday elegant Kurthis.</p>
          <p>Designed with meticulous attention to detail, premium stitching, and custom comfort, we operate in <strong>Kerala</strong> to bring bespoke styles straight to your door. We provide a customized shopping experience where checkout is a conversation, guaranteeing perfect sizes and personal care.</p>
        </div>
        <div className="about-images">
          <div className="about-img-wrapper large">
            <img src={kurthi1Img} alt="Sikwas Design Craftsmanship" />
          </div>
          <div className="about-img-wrapper small">
            <img src={arabic1Img} alt="Sikwas Elegant Arabic Dress" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;
