import React, {useState, useEffect, ReactElement} from 'react';
import {Highlight, themes, Prism} from 'prism-react-renderer';
import LanguageLogo from '@site/src/components/LanguageLogo';
import styles from './styles.module.css';

// Register Prism globally for language support
if (typeof window !== 'undefined') {
  (window as any).Prism = Prism;
}

type CodeLanguage = 'javascript' | 'typescript' | 'delphi' | 'python';

interface CodeExample {
  language: CodeLanguage;
  label: string;
  code: string;
}

interface CodeExamplesProps {
  examples?: CodeExample[];
  javascript?: string;
  typescript?: string;
  delphi?: string;
  python?: string;
}

export default function CodeExamples(props: CodeExamplesProps): ReactElement {
  // Support both array format and individual props
  let examples: CodeExample[] = [];
  
  if (props.examples) {
    examples = props.examples;
  } else {
    if (props.javascript) {
      examples.push({language: 'javascript', label: 'Node JS (Javascript)', code: props.javascript});
    }
    if (props.typescript) {
      examples.push({language: 'typescript', label: 'Node JS (Typescript)', code: props.typescript});
    }
    if (props.delphi) {
      examples.push({language: 'delphi', label: 'Delphi', code: props.delphi});
    }
    if (props.python) {
      examples.push({language: 'python', label: 'Python', code: props.python});
    }
  }

  const [selectedLanguage, setSelectedLanguage] = useState<CodeLanguage>(examples[0]?.language || 'javascript');

  const selectedExample = examples.find(ex => ex.language === selectedLanguage) || examples[0];

  // Load Pascal language support for Delphi
  useEffect(() => {
    if (typeof window !== 'undefined' && selectedLanguage === 'delphi') {
      try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        require('prismjs/components/prism-pascal');
      } catch (e) {
        // Pascal language already loaded or not available
      }
    }
  }, [selectedLanguage]);

  if (examples.length === 0) {
    return <div>No code examples provided</div>;
  }

  // Map language to Prism language identifier
  const getPrismLanguage = (lang: CodeLanguage): string => {
    const languageMap: Record<CodeLanguage, string> = {
      javascript: 'javascript',
      typescript: 'typescript',
      delphi: 'pascal', // Delphi uses Pascal/Object Pascal syntax
      python: 'python',
    };
    return languageMap[lang] || 'javascript';
  };

  const prismLanguage = getPrismLanguage(selectedLanguage);
  
  // Detect dark mode from document
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.getAttribute('data-theme') === 'dark';
    }
    return false;
  });

  React.useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDarkMode(document.documentElement.getAttribute('data-theme') === 'dark');
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className={styles.container}>
      <div className={styles.chipContainer}>
        {examples.map((example) => (
          <button
            key={example.language}
            className={`${styles.chip} ${
              selectedLanguage === example.language ? styles.chipActive : ''
            }`}
            onClick={() => setSelectedLanguage(example.language)}
          >
            <LanguageLogo language={example.language} size="small" />
            <span>{example.label}</span>
          </button>
        ))}
      </div>
      <div className={styles.codeBlock}>
        <Highlight
          theme={isDarkMode ? themes.vsDark : themes.github}
          code={selectedExample?.code || ''}
          language={prismLanguage as any}
        >
          {({className, style, tokens, getLineProps, getTokenProps}) => (
            <pre className={`${styles.code} ${className}`} style={style}>
              <code>
                {tokens.map((line, i) => (
                  <div key={i} {...getLineProps({line})}>
                    {line.map((token, key) => (
                      <span key={key} {...getTokenProps({token})} />
                    ))}
                  </div>
                ))}
              </code>
            </pre>
          )}
        </Highlight>
        <button
          className={styles.copyButton}
          onClick={() => {
            if (selectedExample?.code) {
              navigator.clipboard.writeText(selectedExample.code);
            }
          }}
          title="Copy code"
        >
          📋 Copy
        </button>
      </div>
    </div>
  );
}

