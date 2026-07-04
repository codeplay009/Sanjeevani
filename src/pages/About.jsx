import './About.css'
import { siteConfig } from '../config/site.js'

export default function About() {
  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="about-hero__content">
          <h1>About Our Clinic</h1>
          <p>Dedicated to providing compassionate and comprehensive healthcare.</p>
        </div>
      </section>

      <section className="about-doctor">
        <div className="about-card">
          <div className="about-card__body about-profile-layout">
            <div className="about-profile-left">
              <div className="about-profile-image">
                <img src="/new-dr-ram-image.jpeg" alt={siteConfig.doctorName} />
              </div>
              <div className="about-profile-name">
                <h2>{siteConfig.doctorName}</h2>
                <span className="about-card__badge">Lead Physician</span>
              </div>
              <div className="about-profile-qualifications">
                <h3>Qualifications</h3>
                <ul className="about-list">
                  <li>Bachelor of Ayurvedic Medicine and Surgery (BAMS) from MUHS</li>
                  <li>Expert in Diabetes Reversal</li>
                </ul>
              </div>
            </div>
            <div className="about-profile-details">

            <h3>Biography & Expertise</h3>
            <p>
               {siteConfig.doctorName.replace('Dr. ', '')} is a dedicated Ayurvedic practitioner with a profound understanding of traditional holistic healing methodologies. Holding a BAMS degree from MUHS, he focuses on treating the root causes of chronic illnesses to restore true balance and wellness.
            </p>
            <p>
              He is highly regarded for his expertise in <strong>Diabetes Reversal</strong>, having successfully helped numerous patients regain control of their health through personalized Ayurvedic medicine, strategic dietary interventions, and lifestyle modifications.
            </p>

            <h3>Why Choose Ayurvedic Treatment?</h3>
            <ul className="about-list">
              <li><strong>Holistic Healing:</strong> Addresses the root cause of the illness rather than merely suppressing symptoms.</li>
              <li><strong>No Side Effects:</strong> Utilizes highly effective, natural, plant-based medicines that are safe for the body.</li>
              <li><strong>Personalized Care:</strong> Every treatment plan is uniquely tailored to your specific mind-body constitution (Prakriti).</li>
              <li><strong>Long-Term Wellness:</strong> Focuses on building immunity and preventing future diseases through sustainable lifestyle changes.</li>
            </ul>
          </div>
          </div>
        </div>
      </section>

      <section className="about-clinic">
        <div className="about-card">
          <div className="about-card__header">
            <h2>{siteConfig.clinicName}</h2>
          </div>
          <div className="about-card__body">
            <h3>Our Mission</h3>
            <p>
              At {siteConfig.clinicName}, our mission is to seamlessly blend the ancient, time-tested wisdom of Ayurveda with modern medical insights to provide truly holistic healthcare. We believe in treating the whole person—mind, body, and spirit—rather than just suppressing symptoms. Our goal is to empower our patients to achieve lasting health, vitality, and true well-being through natural, sustainable healing methods.
            </p>

            <h3>Why Sanjeevani?</h3>
            <ul className="about-list">
              <li><strong>Authentic Ayurvedic Care:</strong> We use pure, high-quality herbal formulations tailored to your specific constitution.</li>
              <li><strong>Compassionate Environment:</strong> A peaceful, welcoming clinic where you are heard and treated like family.</li>
              <li><strong>Root-Cause Focus:</strong> Specialized diagnostic methods to identify and treat the underlying causes of chronic illness.</li>
              <li><strong>Community Outreach:</strong> Dedicated home-visit services for the elderly, bedridden, and those who need care brought to them.</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  )
}
