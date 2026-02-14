// App.jsx
import React, { useState } from "react";

const API_BASE = "http://127.0.0.1:8000";

const styles = {
  page: {
    fontFamily: "Arial, sans-serif",
    background: "#f7f7f7",
    margin: 0,
    minHeight: "100vh",
    padding: "20px",
  },
  container: {
    maxWidth: "900px",
    margin: "0 auto",
    background: "#ffffff",
    padding: "20px",
    borderRadius: "10px",
    boxShadow: "0 0 10px rgba(0,0,0,0.1)",
  },
  h1: {
    color: "#2563EB",
    textAlign: "center",
    marginBottom: "5px",
  },
  subtitle: {
    textAlign: "center",
    color: "#555",
    marginBottom: "20px",
  },
  h3: {
    marginTop: "30px",
    color: "#333",
  },
  textarea: {
    width: "100%",
    height: "120px",
    padding: "10px",
    border: "1px solid #ccc",
    borderRadius: "6px",
    fontSize: "15px",
    resize: "none",
    boxSizing: "border-box",
  },
  button: {
    background: "#2563EB",
    color: "#ffffff",
    padding: "12px 20px",
    border: "none",
    borderRadius: "6px",
    fontSize: "16px",
    cursor: "pointer",
    marginTop: "15px",
    marginRight: "10px",
  },
  buttonDisabled: {
    background: "#9bb9ff",
    cursor: "not-allowed",
  },
  section: {
    marginTop: "20px",
    padding: "15px",
    background: "#f0f4ff",
    borderRadius: "8px",
  },
  ipcCard: {
    background: "#ffffff",
    padding: "10px",
    marginTop: "10px",
    borderLeft: "4px solid #2563EB",
    borderRadius: "6px",
    boxShadow: "0 0 5px rgba(0,0,0,0.05)",
    fontSize: "14px",
  },
  pre: {
    whiteSpace: "pre-wrap",
    margin: 0,
    fontFamily: "inherit",
  },
  error: {
    marginTop: "10px",
    color: "#b91c1c",
    fontSize: "14px",
  },
  small: {
    fontSize: "12px",
    color: "#666",
  },
};

function App() {
  const [legalQuery, setLegalQuery] = useState("");
  const [file, setFile] = useState(null);
  const [ocrText, setOcrText] = useState("");
  const [loadingOcr, setLoadingOcr] = useState(false);
  const [loadingAnalyze, setLoadingAnalyze] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleFileChange = (e) => {
    setFile(e.target.files[0] || null);
  };

  const uploadDocument = async () => {
    setError("");
    if (!file) {
      setError("Please select a file first.");
      return;
    }

    try {
      setLoadingOcr(true);
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(`${API_BASE}/api/ocr`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "OCR failed");
      }

      const data = await res.json();
      setOcrText(data.document_text || "");
    } catch (err) {
      setError(err.message || "Error uploading document");
    } finally {
      setLoadingOcr(false);
    }
  };

  const getAnalysis = async () => {
    setError("");
    if (!legalQuery && !ocrText) {
      setError("Please enter a legal issue or extract text from a document.");
      return;
    }

    try {
      setLoadingAnalyze(true);
      const body = {
        user_query: legalQuery || "",
        document_text: ocrText.trim() !== "" ? ocrText : null,
      };

      const res = await fetch(`${API_BASE}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Analysis failed");
      }

      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err.message || "Error calling analysis API");
    } finally {
      setLoadingAnalyze(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h1 style={styles.h1}>NYAAY.AI</h1>
        <p style={styles.subtitle}>
          AI-powered legal information &amp; document understanding
        </p>

        {/* Legal Query Input */}
        <h3 style={styles.h3}>Describe your legal issue:</h3>
        <textarea
          style={styles.textarea}
          placeholder="Type your legal issue here..."
          value={legalQuery}
          onChange={(e) => setLegalQuery(e.target.value)}
        />

        <div>
          <button
            style={{
              ...styles.button,
              ...(loadingAnalyze ? styles.buttonDisabled : {}),
            }}
            onClick={getAnalysis}
            disabled={loadingAnalyze}
          >
            {loadingAnalyze ? "Getting Guidance..." : "Get Guidance"}
          </button>
        </div>

        {/* Document Upload */}
        <h3 style={styles.h3}>Or upload a document for OCR:</h3>
        <input type="file" onChange={handleFileChange} />
        <div>
          <button
            style={{
              ...styles.button,
              ...(loadingOcr ? styles.buttonDisabled : {}),
            }}
            onClick={uploadDocument}
            disabled={loadingOcr}
          >
            {loadingOcr ? "Extracting Text..." : "Extract Text"}
          </button>
        </div>

        {ocrText && (
          <div style={styles.section}>
            <h3 style={styles.h3}>OCR Extracted Text</h3>
            <pre style={styles.pre}>{ocrText}</pre>
          </div>
        )}

        {error && <div style={styles.error}>⚠ {error}</div>}

        {/* Results */}
        {result && (
          <>
            <div style={styles.section}>
              <h3 style={styles.h3}>Issue Summary</h3>
              <p>{result.issue_summary}</p>
            </div>

            <div style={styles.section}>
              <h3 style={styles.h3}>Classification</h3>
              <p>
                <b>Category:</b> {result.classification?.category}
              </p>
              <p>
                <b>Sub-Category:</b>{" "}
                {result.classification?.sub_category || "—"}
              </p>
              <p>
                <b>Tags:</b>{" "}
                {(result.classification?.tags || []).join(", ") || "—"}
              </p>
            </div>

            {result.document_analysis &&
              result.document_analysis.document_type && (
                <div style={styles.section}>
                  <h3 style={styles.h3}>Document Analysis</h3>
                  <p>
                    <b>Document Type:</b>{" "}
                    {result.document_analysis.document_type}
                  </p>
                  <h4>Summary Points:</h4>
                  <ul>
                    {(result.document_analysis.summary_points || []).map(
                      (p, idx) => (
                        <li key={idx}>{p}</li>
                      )
                    )}
                  </ul>
                  <h4>Red Flags:</h4>
                  <ul>
                    {(result.document_analysis.red_flags || []).map(
                      (f, idx) => (
                        <li key={idx} style={{ color: "red" }}>
                          ⚠️ {f}
                        </li>
                      )
                    )}
                  </ul>
                </div>
              )}

            <div style={styles.section}>
              <h3 style={styles.h3}>Relevant Laws &amp; Rights</h3>
              <div>
                {(result.rights_and_laws || []).map((law, idx) => (
                  <div key={idx} style={styles.ipcCard}>
                    <div>
                      <b>
                        {law.act} - {law.section}
                      </b>
                    </div>
                    <div>
                      <b>Title:</b> {law.title}
                    </div>
                    <div>
                      <b>Description:</b> {law.description}
                    </div>
                    <div>
                      <b>Punishment:</b> {law.punishment || "N/A"}
                    </div>
                    <div>
                      <b>Cognizable:</b> {law.cognizable || "N/A"}
                    </div>
                    <div>
                      <b>Bailable:</b> {law.bailable || "N/A"}
                    </div>
                    <div>
                      <b>Court:</b> {law.court || "N/A"}
                    </div>
                    {law.url && (
                      <div>
                        <b>Source:</b>{" "}
                        <a href={law.url} target="_blank" rel="noreferrer">
                          {law.url}
                        </a>
                      </div>
                    )}
                  </div>
                ))}
                {(!result.rights_and_laws ||
                  result.rights_and_laws.length === 0) && (
                  <p>No specific sections identified from IPC dataset.</p>
                )}
              </div>
            </div>

            <div style={styles.section}>
              <h3 style={styles.h3}>Step-By-Step Actions</h3>
              <ul>
                {(result.actions || []).map((a, idx) => (
                  <li key={idx}>{a}</li>
                ))}
              </ul>
            </div>

            <div style={styles.section}>
              <h3 style={styles.h3}>Complaint Template</h3>
              <pre style={styles.pre}>{result.complaint_template}</pre>
            </div>

            <div style={styles.section}>
              <h3 style={styles.h3}>Disclaimer</h3>
              <p style={styles.small}>{result.disclaimer}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
