import type {ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';

import styles from './services.module.css';

type ServiceCard = {
  title: string;
  description: string;
  link: string;
  icon: string;
};

const serviceCards: ServiceCard[] = [
  {
    title: 'Knitto Chatbot Service',
    description: 'Dokumentasi lengkap untuk integrasi dan penggunaan Knitto Chatbot Service',
    link: '/docs/knitto-chatbot-service/intro',
    icon: '🤖',
  },
  {
    title: 'Knitto Api Cloud',
    description: 'Dokumentasi lengkap untuk integrasi dan penggunaan Knitto Api Cloud',
    link: '/docs/knitto-api-cloud/intro',
    icon: '☁️',
  },
];

export default function Services(): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title="Knitto Services"
      description="Dokumentasi dan tools untuk berbagai service Knitto">
      <main>
        <section className={styles.serviceSection}>
          <div className="container">
            <div className={styles.serviceHeader}>
              <Heading as="h1" className={styles.serviceTitle}>
                Dokumentasi & Tools Knitto Services
              </Heading>
              <p className={styles.serviceDescription}>
                Halaman ini berisi dokumentasi lengkap dan tools penggunaan untuk berbagai 
                service yang tersedia di Knitto. Pilih service yang ingin Anda pelajari atau gunakan.
              </p>
            </div>
            <div className={styles.serviceCards}>
              {serviceCards.map((service, idx) => (
                <Link
                  key={idx}
                  to={service.link}
                  className={styles.serviceCard}>
                  <div className={styles.serviceIcon}>{service.icon}</div>
                  <Heading as="h2" className={styles.serviceCardTitle}>
                    {service.title}
                  </Heading>
                  <p className={styles.serviceCardDescription}>{service.description}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
    </Layout>
  );
}

