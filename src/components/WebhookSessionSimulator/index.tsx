import React, {useState, ReactElement} from 'react';
import styles from './styles.module.css';

interface ResultItem {
  type: 'SESSION' | 'HOOK';
  index: number;
  response: any;
  error: string | null;
  sessionValue: boolean | null;
  timestamp: string;
}

const URL_PRESETS = {
  sandbox: 'https://chatbot-gateway.knitto.org',
  local: 'http://localhost:8005',
  custom: '',
};

export default function WebhookSessionSimulator(): ReactElement {
  const [urlPreset, setUrlPreset] = useState<'sandbox' | 'local' | 'custom'>('local');
  const [customUrl, setCustomUrl] = useState('http://localhost:8005');
  const [roomId, setRoomId] = useState('231635081');
  const [requestCount, setRequestCount] = useState(3);
  const [delayMs, setDelayMs] = useState(50);
  const [isNewSession, setIsNewSession] = useState(true);

  // Get current base URL based on preset
  const baseUrl = urlPreset === 'custom' ? customUrl : URL_PRESETS[urlPreset];

  const [results, setResults] = useState<ResultItem[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    success: 0,
    failed: 0,
    sessionTrue: 0,
  });
  const [isLoading, setIsLoading] = useState(false);

  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const updateStats = (newResult: ResultItem) => {
    setStats(prev => ({
      total: prev.total + 1,
      success: prev.success + (newResult.error ? 0 : 1),
      failed: prev.failed + (newResult.error ? 1 : 0),
      sessionTrue: prev.sessionTrue + (newResult.sessionValue === true ? 1 : 0),
    }));
  };

  const addResult = (type: 'SESSION' | 'HOOK', index: number, response: any, error: string | null = null, sessionValue: boolean | null = null) => {
    const timestamp = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      fractionalSecondDigits: 3,
    } as Intl.DateTimeFormatOptions);

    const newResult: ResultItem = {
      type,
      index,
      response,
      error,
      sessionValue,
      timestamp,
    };

    setResults(prev => [newResult, ...prev]);
    updateStats(newResult);
  };

  const testSession = async () => {
    setIsLoading(true);
    const newResults: ResultItem[] = [];

    for (let i = 1; i <= requestCount; i++) {
      const requestData = {
        payload: {
          room: {
            id: roomId,
          },
        },
        is_new_session: isNewSession,
      };

      try {
        const startTime = Date.now();
        const response = await fetch(`${baseUrl}/api/v1/chatbot-gateway/session`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestData),
        });

        let data;
        try {
          data = await response.json();
        } catch (parseError) {
          const text = await response.text();
          data = { message: text || 'No response body', result: null };
        }

        const endTime = Date.now();

        addResult('SESSION', i, {
          status: response.status,
          data: data,
          duration: `${endTime - startTime}ms`,
        }, response.ok ? null : `HTTP ${response.status}`);
      } catch (error: any) {
        addResult('SESSION', i, {
          status: 0,
          data: { message: error.message || String(error), result: null },
          duration: '0ms',
        }, error.message || String(error));
      }

      if (i < requestCount) {
        await delay(delayMs);
      }
    }

    setIsLoading(false);
  };

  const testHook = async () => {
    setIsLoading(true);

    for (let i = 1; i <= requestCount; i++) {
      const requestData = {
        payload: {
          from: {
            id: 12345 + i,
            name: `User ${i}`,
            email: `user${i}@example.com`,
            avatar_url: '',
          },
          message: {
            id: 1000 + i,
            comment_before_id: 999 + i,
            text: `Test message ${i}`,
            type: 'text',
            timestamp: new Date().toISOString(),
          },
          room: {
            id: roomId,
            name: `Room ${roomId}`,
            type: 'single',
            participants: [
              {email: `user${i}@example.com`},
            ],
          },
          type: 'message',
        },
      };

      try {
        const startTime = Date.now();
        const response = await fetch(`${baseUrl}/api/v1/chatbot-gateway/hook`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestData),
        });

        let data;
        try {
          data = await response.json();
        } catch (parseError) {
          const text = await response.text();
          data = { message: text || 'No response body', result: null };
        }

        const endTime = Date.now();

        let sessionValue: boolean | null = null;
        try {
          const logData = typeof data.data === 'string' ? JSON.parse(data.data) : data.data || {};
          sessionValue = logData.resolve === true;
        } catch (e) {
          sessionValue = data.resolve === true;
        }

        addResult('HOOK', i, {
          status: response.status,
          data: data,
          duration: `${endTime - startTime}ms`,
        }, response.ok ? null : `HTTP ${response.status}`, sessionValue);
      } catch (error: any) {
        addResult('HOOK', i, {
          status: 0,
          data: { message: error.message || String(error), result: null },
          duration: '0ms',
        }, error.message || String(error));
      }

      if (i < requestCount) {
        await delay(delayMs);
      }
    }

    setIsLoading(false);
  };

  const testBoth = async () => {
    setIsLoading(true);
    const isNewSessionValue = isNewSession;

    for (let i = 1; i <= requestCount; i++) {
      // Test Session
      const sessionRequestData = {
        payload: {
          room: {
            id: roomId,
          },
        },
        is_new_session: isNewSessionValue,
      };

      try {
        const startTime = Date.now();
        const sessionResponse = await fetch(`${baseUrl}/api/v1/chatbot-gateway/session`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(sessionRequestData),
        });

        let sessionData;
        try {
          sessionData = await sessionResponse.json();
        } catch (parseError) {
          const text = await sessionResponse.text();
          sessionData = { message: text || 'No response body', result: null };
        }

        const endTime = Date.now();

        addResult('SESSION', i, {
          status: sessionResponse.status,
          data: sessionData,
          duration: `${endTime - startTime}ms`,
        }, sessionResponse.ok ? null : `HTTP ${sessionResponse.status}`);
      } catch (error: any) {
        addResult('SESSION', i, {
          status: 0,
          data: { message: error.message || String(error), result: null },
          duration: '0ms',
        }, error.message || String(error));
      }

      await delay(delayMs);

      // Test Hook
      const hookRequestData = {
        payload: {
          from: {
            id: 12345 + i,
            name: `User ${i}`,
            email: `user${i}@example.com`,
            avatar_url: '',
          },
          message: {
            id: 1000 + i,
            comment_before_id: 999 + i,
            text: `Test message ${i}`,
            type: 'text',
            timestamp: new Date().toISOString(),
          },
          room: {
            id: roomId,
            name: `Room ${roomId}`,
            type: 'single',
            participants: [
              {email: `user${i}@example.com`},
            ],
          },
          type: 'message',
        },
      };

      try {
        const startTime = Date.now();
        const hookResponse = await fetch(`${baseUrl}/api/v1/chatbot-gateway/hook`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(hookRequestData),
        });

        let hookData;
        try {
          hookData = await hookResponse.json();
        } catch (parseError) {
          const text = await hookResponse.text();
          hookData = { message: text || 'No response body', result: null };
        }

        const endTime = Date.now();

        let sessionValue: boolean | null = null;
        try {
          const logData = typeof hookData.data === 'string' ? JSON.parse(hookData.data) : hookData.data || {};
          sessionValue = logData.resolve === true;
        } catch (e) {
          sessionValue = hookData.resolve === true;
        }

        addResult('HOOK', i, {
          status: hookResponse.status,
          data: hookData,
          duration: `${endTime - startTime}ms`,
        }, hookResponse.ok ? null : `HTTP ${hookResponse.status}`, sessionValue);
      } catch (error: any) {
        addResult('HOOK', i, {
          status: 0,
          data: { message: error.message || String(error), result: null },
          duration: '0ms',
        }, error.message || String(error));
      }

      if (i < requestCount) {
        await delay(delayMs);
      }
    }

    setIsLoading(false);
  };

  const clearResults = () => {
    setResults([]);
    setStats({
      total: 0,
      success: 0,
      failed: 0,
      sessionTrue: 0,
    });
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      // You could add a toast notification here
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>🧪 Test API Session & Hook</h1>
        <p className={styles.subtitle}>Race Condition Testing - Multiple Requests dengan Delay Milisecond</p>
      </div>

      <div className={styles.configSection}>
        <h3>⚙️ Konfigurasi</h3>
        <div className={styles.configRow}>
          <div className={styles.configGroup}>
            <label htmlFor="urlPreset">Environment</label>
            <select
              id="urlPreset"
              value={urlPreset}
              onChange={(e) => setUrlPreset(e.target.value as 'sandbox' | 'local' | 'custom')}
            >
              <option value="sandbox">Sandbox (chatbot-gateway.knitto.org)</option>
              <option value="local">Local (localhost:8005)</option>
              <option value="custom">Custom URL</option>
            </select>
          </div>
          {urlPreset === 'custom' && (
            <div className={styles.configGroup}>
              <label htmlFor="customUrl">Custom Base URL</label>
              <input
                type="text"
                id="customUrl"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder="https://your-api-url.com"
              />
            </div>
          )}
          {urlPreset !== 'custom' && (
            <div className={styles.configGroup}>
              <label>Current URL</label>
              <input
                type="text"
                value={baseUrl}
                readOnly
                className={styles.readonlyInput}
              />
            </div>
          )}
          <div className={styles.configGroup}>
            <label htmlFor="roomId">Room ID</label>
            <input
              type="text"
              id="roomId"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              placeholder="231635081"
            />
          </div>
          <div className={styles.configGroup}>
            <label htmlFor="requestCount">Jumlah Request</label>
            <input
              type="number"
              id="requestCount"
              value={requestCount}
              onChange={(e) => setRequestCount(parseInt(e.target.value) || 1)}
              min="1"
              max="10"
            />
          </div>
          <div className={styles.configGroup}>
            <label htmlFor="delayMs">Delay (ms)</label>
            <input
              type="number"
              id="delayMs"
              value={delayMs}
              onChange={(e) => setDelayMs(parseInt(e.target.value) || 0)}
              min="0"
              max="1000"
              step="10"
            />
          </div>
        </div>
        <div className={styles.configRow}>
          <div className={styles.configGroup}>
            <label htmlFor="isNewSession">Is New Session (Session API)</label>
            <select
              id="isNewSession"
              value={isNewSession.toString()}
              onChange={(e) => setIsNewSession(e.target.value === 'true')}
            >
              <option value="true">True</option>
              <option value="false">False</option>
            </select>
          </div>
        </div>

        <div className={styles.buttonGroup}>
          <button
            className={styles.btnPrimary}
            onClick={testSession}
            disabled={isLoading}
          >
            {isLoading ? '⏳ Loading...' : '🚀 Test Session'}
          </button>
          <button
            className={styles.btnSuccess}
            onClick={testHook}
            disabled={isLoading}
          >
            {isLoading ? '⏳ Loading...' : '🎣 Test Hook'}
          </button>
          <button
            className={styles.btnPrimary}
            onClick={testBoth}
            disabled={isLoading}
          >
            {isLoading ? '⏳ Loading...' : '🔄 Test Both'}
          </button>
          <button
            className={styles.btnDanger}
            onClick={clearResults}
            disabled={isLoading}
          >
            🗑️ Clear Results
          </button>
        </div>
      </div>

      {stats.total > 0 && (
        <div className={styles.stats}>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Total Requests</div>
            <div className={styles.statValue}>{stats.total}</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Success</div>
            <div className={styles.statValue}>{stats.success}</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Failed</div>
            <div className={styles.statValue}>{stats.failed}</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Session: True</div>
            <div className={styles.statValue}>{stats.sessionTrue}</div>
          </div>
        </div>
      )}

      <div className={styles.results}>
        {results.map((result, idx) => {
          const responseText = result.response 
            ? JSON.stringify(result.response, null, 2) + 
              (result.sessionValue !== null 
                ? `\n\n🔍 Session Value: ${result.sessionValue ? 'TRUE ✅' : 'FALSE ❌'}` 
                : '')
            : `Error: ${result.error}`;
          
          return (
            <div key={idx} className={styles.resultItem}>
              <div className={styles.resultHeader}>
                <span className={styles.resultTitle}>
                  {result.type} Request #{result.index}
                </span>
                <div className={styles.resultHeaderActions}>
                  <button
                    className={styles.copyButton}
                    onClick={() => copyToClipboard(responseText)}
                    title="Copy to clipboard"
                  >
                    📋 Copy
                  </button>
                  <span
                    className={`${styles.resultStatus} ${
                      result.error ? styles.statusError : styles.statusSuccess
                    }`}
                  >
                    {result.error ? '✗ Error' : '✓ Success'}
                  </span>
                </div>
              </div>
              <div className={styles.resultBody}>
                {result.response ? (
                  <pre>
                    {JSON.stringify(result.response, null, 2)}
                    {result.sessionValue !== null && (
                      <div style={{marginTop: '10px', fontWeight: 'bold'}}>
                        🔍 Session Value: {result.sessionValue ? 'TRUE ✅' : 'FALSE ❌'}
                      </div>
                    )}
                  </pre>
                ) : (
                  <div>Error: {result.error}</div>
                )}
              </div>
              <div className={styles.timestamp}>⏰ {result.timestamp}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

