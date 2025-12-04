import React, {useState, ReactElement} from 'react';
import styles from './styles.module.css';

interface ResultItem {
  response: any;
  error: string | null;
  timestamp: string;
}

const URL_PRESETS = {
  sandbox: 'https://api-chatbot-data.knitto.org',
  custom: '',
};

export default function SendMessageSimulator(): ReactElement {
  const [urlPreset, setUrlPreset] = useState<'sandbox' | 'custom'>('sandbox');
  const [customUrl, setCustomUrl] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [idRoom, setIdRoom] = useState('');
  const [noHp, setNoHp] = useState('6281234567890');
  const [messageType, setMessageType] = useState<'text' | 'interactive' | 'image' | 'video' | 'template' | 'template_paid' | 'document'>('text');
  
  // Message content based on type
  const [textBody, setTextBody] = useState('Halo, bagaimana saya bisa membantu Anda hari ini?');
  const [interactiveBody, setInteractiveBody] = useState('Silahkan pilih pilihan berikut:');
  const [interactiveButton, setInteractiveButton] = useState('Pilihan');
  const [interactiveTitle, setInteractiveTitle] = useState('Pilihana');
  const [interactiveRows, setInteractiveRows] = useState<Array<{id: number; title: string}>>([
    {id: 1, title: '1. Pilihan 1'},
    {id: 2, title: '2. Pilihan 2'},
    {id: 3, title: '3. Pilihan 3'},
  ]);
  
  const [imageLink, setImageLink] = useState('https://example.com/image.jpg');
  const [imageCaption, setImageCaption] = useState('Ini adalah gambar yang Anda minta');
  
  const [videoLink, setVideoLink] = useState('https://example.com/video.mp4');
  const [videoCaption, setVideoCaption] = useState('Tonton video ini');
  
  const [templateName, setTemplateName] = useState('pesan_gagal_edit_order');
  const [templateNamespace, setTemplateNamespace] = useState('45ed01d5_aec1_4c0f_a598_597572c4067c');
  const [templateLanguage, setTemplateLanguage] = useState('id');
  const [templateVariables, setTemplateVariables] = useState<string[]>(['OH125678675', 'TEST TEMPLATE BERBAYAR CHATBOT DATA']);
  const [templatePhoneNumbers, setTemplatePhoneNumbers] = useState<string[]>(['6281224837543']);
  const [templateHideVariables, setTemplateHideVariables] = useState('false');
  const [templateMessage, setTemplateMessage] = useState('Mohon maaf Kak, proses edit untuk No Order OH10 gagal dilakukan karena Alasan 🙏');
  
  const [documentLink, setDocumentLink] = useState('https://example.com/document.pdf');
  const [documentCaption, setDocumentCaption] = useState('Ini adalah dokumen Anda');
  const [documentFilename, setDocumentFilename] = useState('document.pdf');

  const [results, setResults] = useState<ResultItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);

  const baseUrl = urlPreset === 'custom' ? customUrl : URL_PRESETS[urlPreset];

  const buildMessages = () => {
    const messages: any[] = [];

    switch (messageType) {
      case 'text':
        messages.push({
          type: 'text',
          body: textBody,
        });
        break;

      case 'interactive':
        messages.push({
          type: 'interactive',
          body: interactiveBody,
          action: {
            button: interactiveButton,
            sections: [
              {
                title: interactiveTitle,
                rows: interactiveRows,
              },
            ],
          },
        });
        break;

      case 'image':
        messages.push({
          type: 'image',
          payload: {
            link: imageLink,
            ...(imageCaption && {caption: imageCaption}),
          },
        });
        break;

      case 'video':
        messages.push({
          type: 'video',
          payload: {
            link: videoLink,
            ...(videoCaption && {caption: videoCaption}),
          },
        });
        break;

      case 'template':
        messages.push({
          type: 'template',
          payload: {
            template_name: templateName,
            namespace: templateNamespace,
            language: templateLanguage,
            variables: templateVariables.filter(v => v.trim()),
            phone_numbers: templatePhoneNumbers.filter(p => p.trim()),
            hide_variables: templateHideVariables,
            message: templateMessage,
          },
        });
        break;

      case 'template_paid':
        messages.push({
          type: 'template_paid',
          payload: {
            template_name: templateName,
            namespace: templateNamespace,
            language: templateLanguage,
            variables: templateVariables.filter(v => v.trim()),
            phone_numbers: templatePhoneNumbers.filter(p => p.trim()),
            hide_variables: templateHideVariables,
          },
        });
        break;

      case 'document':
        messages.push({
          type: 'document',
          payload: {
            link: documentLink,
            ...(documentCaption && {caption: documentCaption}),
            ...(documentFilename && {filename: documentFilename}),
          },
        });
        break;
    }

    return messages;
  };

  const generateCurlCommand = (): string => {
    const requestData = {
      idRoom: parseInt(idRoom) || 0,
      noHp: noHp || '',
      messages: buildMessages(),
    };

    const jsonBody = JSON.stringify(requestData, null, 2);
    // Escape single quotes for bash
    const escapedBody = jsonBody.replace(/'/g, "'\\''");

    const curlCommand = `curl -X POST ${baseUrl}/third-party/send-chatbot-message \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${accessToken}" \\
  -d '${escapedBody}'`;

    return curlCommand;
  };

  const copyCurlCommand = async () => {
    const curlCommand = generateCurlCommand();
    try {
      await navigator.clipboard.writeText(curlCommand);
      setCopiedCurl(true);
      setTimeout(() => setCopiedCurl(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
      alert('Gagal menyalin curl command');
    }
  };

  const sendMessage = async () => {
    if (!accessToken) {
      alert('Access Token harus diisi!');
      return;
    }
    if (!idRoom) {
      alert('ID Room harus diisi!');
      return;
    }
    if (!noHp) {
      alert('Nomor HP harus diisi!');
      return;
    }

    setIsLoading(true);

    const requestData = {
      idRoom: parseInt(idRoom),
      noHp: noHp,
      messages: buildMessages(),
    };

    try {
      const startTime = Date.now();
      const response = await fetch(`${baseUrl}/third-party/send-chatbot-message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify(requestData),
      });

      let data;
      try {
        data = await response.json();
      } catch (parseError) {
        // If response is not JSON, try to get text
        const text = await response.text();
        data = { message: text || 'No response body', result: null };
      }

      const endTime = Date.now();

      const timestamp = new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        fractionalSecondDigits: 3,
      } as Intl.DateTimeFormatOptions);

      setResults(prev => [{
        response: {
          status: response.status,
          data: data,
          duration: `${endTime - startTime}ms`,
        },
        error: response.ok ? null : `HTTP ${response.status}`,
        timestamp,
      }, ...prev]);
    } catch (error: any) {
      const timestamp = new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        fractionalSecondDigits: 3,
      } as Intl.DateTimeFormatOptions);

      setResults(prev => [{
        response: {
          status: 0,
          data: { message: error.message || String(error), result: null },
          duration: '0ms',
        },
        error: error.message || String(error),
        timestamp,
      }, ...prev]);
    }

    setIsLoading(false);
  };

  const clearResults = () => {
    setResults([]);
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
        <h1>📤 Test Send Chatbot Message</h1>
        <p className={styles.subtitle}>Testing API `/third-party/send-chatbot-message`</p>
      </div>

      <div className={styles.configSection}>
        <h3>⚙️ Konfigurasi</h3>
        <div className={styles.configRow}>
          <div className={styles.configGroup}>
            <label htmlFor="urlPreset">Environment</label>
            <select
              id="urlPreset"
              value={urlPreset}
              onChange={(e) => setUrlPreset(e.target.value as 'sandbox' | 'custom')}
            >
              <option value="sandbox">Sandbox (api-chatbot-data.knitto.org)</option>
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
        </div>

        <div className={styles.configRow}>
          <div className={styles.configGroup}>
            <label htmlFor="accessToken">Access Token (Bearer) *</label>
            <input
              type="text"
              id="accessToken"
              value={accessToken}
              onChange={(e) => setAccessToken(e.target.value)}
              placeholder="Masukkan access token"
            />
          </div>
          <div className={styles.configGroup}>
            <label htmlFor="idRoom">ID Room *</label>
            <input
              type="number"
              id="idRoom"
              value={idRoom}
              onChange={(e) => setIdRoom(e.target.value)}
              placeholder="123456"
            />
          </div>
          <div className={styles.configGroup}>
            <label htmlFor="noHp">Nomor HP *</label>
            <input
              type="text"
              id="noHp"
              value={noHp}
              onChange={(e) => setNoHp(e.target.value)}
              placeholder="6281234567890"
            />
          </div>
          <div className={styles.configGroup}>
            <label htmlFor="messageType">Tipe Pesan</label>
            <select
              id="messageType"
              value={messageType}
              onChange={(e) => setMessageType(e.target.value as any)}
            >
              <option value="text">Text</option>
              <option value="interactive">Interactive</option>
              <option value="image">Image</option>
              <option value="video">Video</option>
              <option value="template">Template</option>
              <option value="template_paid">Template Paid</option>
              <option value="document">Document</option>
            </select>
          </div>
        </div>

        {/* Message Type Specific Fields */}
        {messageType === 'text' && (
          <div className={styles.messageSection}>
            <h4>📝 Text Message</h4>
            <div className={styles.configRow}>
              <div className={styles.configGroup} style={{gridColumn: '1 / -1'}}>
                <label htmlFor="textBody">Body</label>
                <textarea
                  id="textBody"
                  value={textBody}
                  onChange={(e) => setTextBody(e.target.value)}
                  placeholder="Masukkan teks pesan"
                  rows={3}
                  className={styles.textarea}
                />
              </div>
            </div>
          </div>
        )}

        {messageType === 'interactive' && (
          <div className={styles.messageSection}>
            <h4>🎯 Interactive Message</h4>
            <div className={styles.configRow}>
              <div className={styles.configGroup} style={{gridColumn: '1 / -1'}}>
                <label htmlFor="interactiveBody">Body</label>
                <textarea
                  id="interactiveBody"
                  value={interactiveBody}
                  onChange={(e) => setInteractiveBody(e.target.value)}
                  rows={2}
                  className={styles.textarea}
                />
              </div>
              <div className={styles.configGroup}>
                <label htmlFor="interactiveButton">Button Text</label>
                <input
                  type="text"
                  id="interactiveButton"
                  value={interactiveButton}
                  onChange={(e) => setInteractiveButton(e.target.value)}
                />
              </div>
              <div className={styles.configGroup}>
                <label htmlFor="interactiveTitle">Section Title</label>
                <input
                  type="text"
                  id="interactiveTitle"
                  value={interactiveTitle}
                  onChange={(e) => setInteractiveTitle(e.target.value)}
                />
              </div>
              <div className={styles.configGroup} style={{gridColumn: '1 / -1'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px'}}>
                  <label>Rows</label>
                  <button
                    type="button"
                    className={styles.btnAddRow}
                    onClick={() => {
                      const newId = interactiveRows.length > 0 
                        ? Math.max(...interactiveRows.map(r => r.id)) + 1 
                        : 1;
                      setInteractiveRows([...interactiveRows, {id: newId, title: ''}]);
                    }}
                  >
                    ➕ Add Row
                  </button>
                </div>
                {interactiveRows.map((row, idx) => (
                  <div key={row.id} className={styles.rowItem}>
                    <input
                      type="text"
                      value={row.title}
                      onChange={(e) => {
                        const newRows = [...interactiveRows];
                        newRows[idx].title = e.target.value;
                        setInteractiveRows(newRows);
                      }}
                      placeholder={`Row ${idx + 1} title`}
                      className={styles.rowInput}
                    />
                    <button
                      type="button"
                      className={styles.btnRemoveRow}
                      onClick={() => {
                        setInteractiveRows(interactiveRows.filter((_, i) => i !== idx));
                      }}
                      disabled={interactiveRows.length <= 1}
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {messageType === 'image' && (
          <div className={styles.messageSection}>
            <h4>🖼️ Image Message</h4>
            <div className={styles.configRow}>
              <div className={styles.configGroup} style={{gridColumn: '1 / -1'}}>
                <label htmlFor="imageLink">Image Link *</label>
                <input
                  type="text"
                  id="imageLink"
                  value={imageLink}
                  onChange={(e) => setImageLink(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                />
              </div>
              <div className={styles.configGroup} style={{gridColumn: '1 / -1'}}>
                <label htmlFor="imageCaption">Caption (optional)</label>
                <input
                  type="text"
                  id="imageCaption"
                  value={imageCaption}
                  onChange={(e) => setImageCaption(e.target.value)}
                  placeholder="Ini adalah gambar yang Anda minta"
                />
              </div>
            </div>
          </div>
        )}

        {messageType === 'video' && (
          <div className={styles.messageSection}>
            <h4>🎥 Video Message</h4>
            <div className={styles.configRow}>
              <div className={styles.configGroup} style={{gridColumn: '1 / -1'}}>
                <label htmlFor="videoLink">Video Link *</label>
                <input
                  type="text"
                  id="videoLink"
                  value={videoLink}
                  onChange={(e) => setVideoLink(e.target.value)}
                  placeholder="https://example.com/video.mp4"
                />
              </div>
              <div className={styles.configGroup} style={{gridColumn: '1 / -1'}}>
                <label htmlFor="videoCaption">Caption (optional)</label>
                <input
                  type="text"
                  id="videoCaption"
                  value={videoCaption}
                  onChange={(e) => setVideoCaption(e.target.value)}
                  placeholder="Tonton video ini"
                />
              </div>
            </div>
          </div>
        )}

        {messageType === 'template' && (
          <div className={styles.messageSection}>
            <h4>📋 Template Message</h4>
            <div className={styles.configRow}>
              <div className={styles.configGroup}>
                <label htmlFor="templateName">Template Name *</label>
                <input
                  type="text"
                  id="templateName"
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                />
              </div>
              <div className={styles.configGroup}>
                <label htmlFor="templateNamespace">Namespace *</label>
                <input
                  type="text"
                  id="templateNamespace"
                  value={templateNamespace}
                  onChange={(e) => setTemplateNamespace(e.target.value)}
                />
              </div>
              <div className={styles.configGroup}>
                <label htmlFor="templateLanguage">Language *</label>
                <input
                  type="text"
                  id="templateLanguage"
                  value={templateLanguage}
                  onChange={(e) => setTemplateLanguage(e.target.value)}
                />
              </div>
              <div className={styles.configGroup}>
                <label htmlFor="templateHideVariables">Hide Variables</label>
                <select
                  id="templateHideVariables"
                  value={templateHideVariables}
                  onChange={(e) => setTemplateHideVariables(e.target.value)}
                >
                  <option value="true">True</option>
                  <option value="false">False</option>
                </select>
              </div>
              <div className={styles.configGroup} style={{gridColumn: '1 / -1'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px'}}>
                  <label>Variables</label>
                  <button
                    type="button"
                    className={styles.btnAddRow}
                    onClick={() => {
                      setTemplateVariables([...templateVariables, '']);
                    }}
                  >
                    ➕ Add Variable
                  </button>
                </div>
                {templateVariables.map((variable, idx) => (
                  <div key={idx} className={styles.rowItem}>
                    <input
                      type="text"
                      value={variable}
                      onChange={(e) => {
                        const newVariables = [...templateVariables];
                        newVariables[idx] = e.target.value;
                        setTemplateVariables(newVariables);
                      }}
                      placeholder={`Variable ${idx + 1}`}
                      className={styles.rowInput}
                    />
                    <button
                      type="button"
                      className={styles.btnRemoveRow}
                      onClick={() => {
                        setTemplateVariables(templateVariables.filter((_, i) => i !== idx));
                      }}
                      disabled={templateVariables.length <= 1}
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>
              <div className={styles.configGroup} style={{gridColumn: '1 / -1'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px'}}>
                  <label>Phone Numbers</label>
                  <button
                    type="button"
                    className={styles.btnAddRow}
                    onClick={() => {
                      setTemplatePhoneNumbers([...templatePhoneNumbers, '']);
                    }}
                  >
                    ➕ Add Phone Number
                  </button>
                </div>
                {templatePhoneNumbers.map((phoneNumber, idx) => (
                  <div key={idx} className={styles.rowItem}>
                    <input
                      type="text"
                      value={phoneNumber}
                      onChange={(e) => {
                        const newPhoneNumbers = [...templatePhoneNumbers];
                        newPhoneNumbers[idx] = e.target.value;
                        setTemplatePhoneNumbers(newPhoneNumbers);
                      }}
                      placeholder={`Phone Number ${idx + 1} (e.g., 6281224837543)`}
                      className={styles.rowInput}
                    />
                    <button
                      type="button"
                      className={styles.btnRemoveRow}
                      onClick={() => {
                        setTemplatePhoneNumbers(templatePhoneNumbers.filter((_, i) => i !== idx));
                      }}
                      disabled={templatePhoneNumbers.length <= 1}
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>
              <div className={styles.configGroup} style={{gridColumn: '1 / -1'}}>
                <label htmlFor="templateMessage">Message *</label>
                <textarea
                  id="templateMessage"
                  value={templateMessage}
                  onChange={(e) => setTemplateMessage(e.target.value)}
                  rows={3}
                  className={styles.textarea}
                />
              </div>
            </div>
          </div>
        )}

        {messageType === 'template_paid' && (
          <div className={styles.messageSection}>
            <h4>💰 Template Paid Message</h4>
            <div className={styles.configRow}>
              <div className={styles.configGroup}>
                <label htmlFor="templateName">Template Name *</label>
                <input
                  type="text"
                  id="templateName"
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                />
              </div>
              <div className={styles.configGroup}>
                <label htmlFor="templateNamespace">Namespace *</label>
                <input
                  type="text"
                  id="templateNamespace"
                  value={templateNamespace}
                  onChange={(e) => setTemplateNamespace(e.target.value)}
                />
              </div>
              <div className={styles.configGroup}>
                <label htmlFor="templateLanguage">Language *</label>
                <input
                  type="text"
                  id="templateLanguage"
                  value={templateLanguage}
                  onChange={(e) => setTemplateLanguage(e.target.value)}
                />
              </div>
              <div className={styles.configGroup}>
                <label htmlFor="templateHideVariables">Hide Variables</label>
                <select
                  id="templateHideVariables"
                  value={templateHideVariables}
                  onChange={(e) => setTemplateHideVariables(e.target.value)}
                >
                  <option value="true">True</option>
                  <option value="false">False</option>
                </select>
              </div>
              <div className={styles.configGroup} style={{gridColumn: '1 / -1'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px'}}>
                  <label>Variables</label>
                  <button
                    type="button"
                    className={styles.btnAddRow}
                    onClick={() => {
                      setTemplateVariables([...templateVariables, '']);
                    }}
                  >
                    ➕ Add Variable
                  </button>
                </div>
                {templateVariables.map((variable, idx) => (
                  <div key={idx} className={styles.rowItem}>
                    <input
                      type="text"
                      value={variable}
                      onChange={(e) => {
                        const newVariables = [...templateVariables];
                        newVariables[idx] = e.target.value;
                        setTemplateVariables(newVariables);
                      }}
                      placeholder={`Variable ${idx + 1}`}
                      className={styles.rowInput}
                    />
                    <button
                      type="button"
                      className={styles.btnRemoveRow}
                      onClick={() => {
                        setTemplateVariables(templateVariables.filter((_, i) => i !== idx));
                      }}
                      disabled={templateVariables.length <= 1}
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>
              <div className={styles.configGroup} style={{gridColumn: '1 / -1'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px'}}>
                  <label>Phone Numbers</label>
                  <button
                    type="button"
                    className={styles.btnAddRow}
                    onClick={() => {
                      setTemplatePhoneNumbers([...templatePhoneNumbers, '']);
                    }}
                  >
                    ➕ Add Phone Number
                  </button>
                </div>
                {templatePhoneNumbers.map((phoneNumber, idx) => (
                  <div key={idx} className={styles.rowItem}>
                    <input
                      type="text"
                      value={phoneNumber}
                      onChange={(e) => {
                        const newPhoneNumbers = [...templatePhoneNumbers];
                        newPhoneNumbers[idx] = e.target.value;
                        setTemplatePhoneNumbers(newPhoneNumbers);
                      }}
                      placeholder={`Phone Number ${idx + 1} (e.g., 6281224837543)`}
                      className={styles.rowInput}
                    />
                    <button
                      type="button"
                      className={styles.btnRemoveRow}
                      onClick={() => {
                        setTemplatePhoneNumbers(templatePhoneNumbers.filter((_, i) => i !== idx));
                      }}
                      disabled={templatePhoneNumbers.length <= 1}
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {messageType === 'document' && (
          <div className={styles.messageSection}>
            <h4>📄 Document Message</h4>
            <div className={styles.configRow}>
              <div className={styles.configGroup} style={{gridColumn: '1 / -1'}}>
                <label htmlFor="documentLink">Document Link *</label>
                <input
                  type="text"
                  id="documentLink"
                  value={documentLink}
                  onChange={(e) => setDocumentLink(e.target.value)}
                  placeholder="https://example.com/document.pdf"
                />
              </div>
              <div className={styles.configGroup}>
                <label htmlFor="documentCaption">Caption (optional)</label>
                <input
                  type="text"
                  id="documentCaption"
                  value={documentCaption}
                  onChange={(e) => setDocumentCaption(e.target.value)}
                />
              </div>
              <div className={styles.configGroup}>
                <label htmlFor="documentFilename">Filename (optional)</label>
                <input
                  type="text"
                  id="documentFilename"
                  value={documentFilename}
                  onChange={(e) => setDocumentFilename(e.target.value)}
                />
              </div>
            </div>
          </div>
        )}

        <div className={styles.buttonGroup}>
          <button
            className={styles.btnPrimary}
            onClick={sendMessage}
            disabled={isLoading || !baseUrl}
          >
            {isLoading ? '⏳ Sending...' : '📤 Send Message'}
          </button>
          <button
            className={styles.btnCopyCurl}
            onClick={copyCurlCommand}
            disabled={!baseUrl || !accessToken || !idRoom || !noHp}
            title="Copy cURL command"
          >
            {copiedCurl ? '✅ Copied!' : '📋 Copy cURL'}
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

      <div className={styles.results}>
        {results.map((result, idx) => {
          const responseText = result.response 
            ? JSON.stringify(result.response, null, 2)
            : `Error: ${result.error}`;
          
          return (
            <div key={idx} className={styles.resultItem}>
              <div className={styles.resultHeader}>
                <span className={styles.resultTitle}>Response</span>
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
                  <pre>{JSON.stringify(result.response, null, 2)}</pre>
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

