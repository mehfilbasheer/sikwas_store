import React from 'react';
import kurthi1Img from '../assets/kurthi_1.png';
import arabic1Img from '../assets/arabic_1.png';

function About() {
  return (
    <section id="about" className="about-section">
      <div className="about-container">
        <div className="about-content">
          <span className="about-subtitle">The Ayora Vision</span>
          <h2 className="about-title">Timeless Grace for the Modern Woman</h2>
          <p>Ayora was founded on the philosophy of blending rich cultural heritage with modern minimalistic style. Inspired by the timeless elegance of desert artistry and the classic poise of ethnic Indian casuals, we create stunning everyday wear from the finest pure cotton.</p>
          <p>Designed with meticulous attention to detail, premium stitching, and custom comfort, we operate in <strong>Kerala</strong> to bring bespoke styles straight to your door. We provide a personalized shopping experience where checkout is a conversation—guaranteeing perfect sizes, tailored fits, and personal care.</p>
        </div>
        <div className="about-images">
          <div className="about-img-wrapper large">
            <img src={kurthi1Img} alt="Ayora Design Craftsmanship" />
          </div>
          <div className="about-img-wrapper small">
            <img src={arabic1Img} alt="Ayora Premium Cotton Casuals" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;
