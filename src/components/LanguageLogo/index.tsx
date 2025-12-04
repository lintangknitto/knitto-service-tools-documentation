import React, {ReactElement} from 'react';
import styles from './styles.module.css';

type Language = 'javascript' | 'typescript' | 'delphi' | 'python';

interface LanguageLogoProps {
  language: Language;
  size?: 'small' | 'medium' | 'large';
  showLabel?: boolean;
}

const languageConfig: Record<Language, {name: string; logoPath: string}> = {
  javascript: {
    name: 'JavaScript',
    logoPath: '/img/logo/javascript.png',
  },
  typescript: {
    name: 'TypeScript',
    logoPath: '/img/logo/typescript.png',
  },
  delphi: {
    name: 'Delphi',
    logoPath: '/img/logo/delphi.png',
  },
  python: {
    name: 'Python',
    logoPath: '/img/logo/python.png',
  },
};

export default function LanguageLogo({
  language,
  size = 'medium',
  showLabel = false,
}: LanguageLogoProps): ReactElement {
  const config = languageConfig[language];

  return (
    <div className={`${styles.logo} ${styles[size]}`}>
      <img
        src={config.logoPath}
        alt={config.name}
        className={styles.logoIcon}
        title={config.name}
      />
      {showLabel && <span className={styles.logoLabel}>{config.name}</span>}
    </div>
  );
}

