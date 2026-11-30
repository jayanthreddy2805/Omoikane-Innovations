"use client";

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { getImageProps } from 'next/image';
import Image from '@/components/shared/LoadAwareImage';
import ContactForm from '@/components/features/contact/ContactForm';
import FormSuccessState from '@/components/shared/FormSuccessState';
import styles from './page.module.css';

const MOBILE_BLANK_PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

function FadeUp({ children, className = '' }) {
  return <div className={className}>{children}</div>;
}

function ContactFormWithQuery({ onSuccess }) {
  const searchParams = useSearchParams();
  const subject = searchParams.get('subject') || '';
  return <ContactForm query={{ subject }} onSuccess={onSuccess} />;
}

export default function ContactPage() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const desktopVisual = getImageProps({
    src: '/images/contact/enquiry-visual.png',
    alt: 'Strategic blueprint',
    fill: true,
    sizes: '480px',
  }).props;
  useEffect(() => {
    if (window.location.hash === '#contact-form') document.getElementById('contact-form')?.scrollIntoView();
  }, []);

  return (
    <div className={styles.pageWrapper}>
      <noscript>Please email info@omoikaneinnovations.com or call +91-8861035848 to contact our team.</noscript>
      <div className={styles.ambientGlow}></div>
      
      {/* 2. ENQUIRY SECTION */}
      <section className={styles.enquirySection}>
        <div className={styles.container}>
          
          {!isSubmitted ? (
            <>
              <div className={styles.contactHeroWrapper}>
                <h1 className={styles.letsConnectTitle}>
                  <span>LET’S</span>{' '}
                  <span>CONNECT</span>
                </h1>
                <div className={styles.drawingWrapper}>
                   <Image 
                      src="/images/contact/aeronautical-drawing-sketch.png" 
                      alt="Aeronautical Drawing" 
                      fill
                      sizes="(max-width: 768px) 100vw, 45vw"
                      loading="eager"
                      decoding="sync"
                      className={styles.drawingImage} 
                    />
                </div>
              </div>

              <div className={styles.enquiryGrid}>
                <div className={styles.introReveal}>
                  <div className={styles.enquiryContext}>
                    <p className={styles.enquiryText}>
                      Connect with the minds behind Omoikane. Whether it’s a technical deep-dive or a strategic partnership, let’s start the conversation.
                    </p>
                    <div className={styles.enquiryVisualContainer}>
                      <link rel="preload" as="image" imageSrcSet={desktopVisual.srcSet} imageSizes="480px" media="(min-width: 901px)" fetchPriority="high" />
                      <div className={styles.enquiryVisualWrapper}>
                        <picture>
                          <source media="(max-width: 900px)" srcSet={MOBILE_BLANK_PIXEL} />
                          <Image 
                            src="/images/contact/enquiry-visual.png" 
                            alt="Strategic blueprint" 
                            fill 
                            loading="eager"
                            fetchPriority="high"
                            sizes="480px"
                            className={styles.enquiryImage} 
                          />
                        </picture>
                      </div>
                    </div>
                  </div>
                </div>
                <div id="contact-form" style={{scrollMarginTop: 120}} className={styles.formWrapper}>
                  <Suspense fallback={<ContactForm onSuccess={() => setIsSubmitted(true)} />}>
                    <ContactFormWithQuery onSuccess={() => setIsSubmitted(true)} />
                  </Suspense>
                </div>
              </div>
            </>
          ) : (
            <FadeUp delay={0.1}>
              <FormSuccessState />
            </FadeUp>
          )}

        </div>
      </section>

    </div>
  );
}
