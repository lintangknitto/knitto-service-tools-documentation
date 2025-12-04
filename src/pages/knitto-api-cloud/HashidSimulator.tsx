import React, {useState, ReactElement} from 'react';
import styles from './HashidSimulator.module.css';

type ApiResponse = {
  message?: string;
  data?: Record<string, unknown>;
  result?: unknown;
  path?: string;
  [key: string]: unknown;
};

export default function HashidSimulator(): ReactElement {
  const [folder, setFolder] = useState<'resi' | 'konfirmasi_pembayaran'>('resi');
  const [noHp, setNoHp] = useState('');
  const [resultPath, setResultPath] = useState<string | null>(null);
  const [rawResponse, setRawResponse] = useState<ApiResponse | null>(null);
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const extractPath = (data: ApiResponse): string | null => {
    const possibleValues = [
      data.path,
      data.result,
      data?.data && (data.data as Record<string, unknown>).path,
      data?.data && (data.data as Record<string, unknown>).result,
    ];

    for (const value of possibleValues) {
      if (typeof value === 'string' && value.trim().length > 0) {
        return value;
      }
    }
    return null;
  };

  const generateHash = async () => {
    if (!noHp.trim()) {
      alert('Nomor HP harus diisi!');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResultPath(null);
    setRawResponse(null);
    setCopied(false);

    try {
      const response = await fetch('https://api.knitto.org/tool/encryption', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-access-token': 'knitto35',
        },
        body: JSON.stringify({
          folder,
          no_hp: noHp,
        }),
      });

      let data: ApiResponse = {};
      try {
        data = await response.json();
      } catch (parseError) {
        console.error('Failed to parse response JSON:', parseError);
      }

      if (!response.ok) {
        const message =
          typeof data?.message === 'string'
            ? data.message
            : `Request gagal dengan status ${response.status}`;
        throw new Error(message);
      }

      const path = extractPath(data);
      setResultPath(path);
      setRawResponse(data);
    } catch (err) {
      console.error('Error generating hash:', err);
      setError(err instanceof Error ? err.message : 'Terjadi error saat generate hash');
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = async () => {
    if (resultPath) {
      try {
        await navigator.clipboard.writeText(resultPath);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy:', err);
        alert('Gagal menyalin hasil');
      }
    }
  };

  const clearResult = () => {
    setResultPath(null);
    setRawResponse(null);
    setCopied(false);
    setError(null);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>🔐 Hashid Simulator</h2>
        <p className={styles.subtitle}>Generate hash SHA256 dari folder dan nomor HP</p>
      </div>

      <div className={styles.inputSection}>
        <div className={styles.inputGroup}>
          <label htmlFor="folder">Folder *</label>
          <select
            id="folder"
            value={folder}
            onChange={(e) => setFolder(e.target.value as 'resi' | 'konfirmasi_pembayaran')}
            className={styles.select}
          >
            <option value="resi">resi</option>
            <option value="konfirmasi_pembayaran">konfirmasi_pembayaran</option>
          </select>
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="noHp">Nomor HP *</label>
          <input
            type="text"
            id="noHp"
            value={noHp}
            onChange={(e) => setNoHp(e.target.value)}
            placeholder="081234567890"
            className={styles.input}
          />
        </div>

        <div className={styles.buttonGroup}>
          <button
            className={styles.btnPrimary}
            onClick={generateHash}
            disabled={!noHp.trim() || isLoading}
          >
            {isLoading ? '⏳ Generating...' : '🔄 Generate Hash'}
          </button>
          {resultPath && !isLoading && (
            <>
              <button
                className={styles.btnCopy}
                onClick={copyToClipboard}
              >
                {copied ? '✅ Copied!' : '📋 Copy Result'}
              </button>
              <button
                className={styles.btnClear}
                onClick={clearResult}
              >
                🗑️ Clear
              </button>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className={styles.errorBanner}>
          ⚠️ {error}
        </div>
      )}

      {resultPath && (
        <div className={styles.resultSection}>
          <div className={styles.resultHeader}>
            <h3>Hasil Hash</h3>
          </div>
          <div className={styles.resultBody}>
            {resultPath.includes('/') && (
              <>
                <div className={styles.resultItem}>
                  <div className={styles.resultLabel}>Hash Folder:</div>
                  <div className={styles.resultValue}>{resultPath.split('/')[0]}</div>
                </div>
                <div className={styles.resultItem}>
                  <div className={styles.resultLabel}>Hash No HP:</div>
                  <div className={styles.resultValue}>{resultPath.split('/')[1]}</div>
                </div>
              </>
            )}
            <div className={styles.resultItem}>
              <div className={styles.resultLabel}>Hasil Akhir:</div>
              <div className={styles.resultFinal}>{resultPath}</div>
            </div>
          </div>
        </div>
      )}

      {rawResponse && (
        <div className={styles.rawResponseSection}>
          <div className={styles.resultHeader}>
            <h3>Raw Response API</h3>
          </div>
          <pre className={styles.rawResponse}>
            {JSON.stringify(rawResponse, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}


