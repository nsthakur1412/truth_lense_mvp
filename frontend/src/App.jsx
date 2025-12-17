import React, { useState } from 'react';
import { InputForm } from './components/InputForm';
import { ResultCard } from './components/ResultCard';
import { ScanSearch } from 'lucide-react';

function App() {
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAnalyze = async (input) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      // In production, use env var for API URL
      const response = await fetch('http://127.0.0.1:8000/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          input_text: input,
          input_type: input.startsWith('http') ? 'url' : 'text'
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Analysis failed');
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container">
      <header style={{ marginBottom: '3rem', textAlign: 'center' }}>
        <h1 style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', fontSize: '2.5rem' }}>
          <ScanSearch size={40} color="var(--accent)" />
          Truth Lense
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
          AI-Powered Claim Verification & Evidence Mapping
        </p>
      </header>

      <main>
        <InputForm onAnalyze={handleAnalyze} isLoading={isLoading} />

        {error && (
          <div className="card" style={{ borderColor: 'var(--danger)', color: 'var(--danger)', marginBottom: '2rem' }}>
            <strong>Error:</strong> {error}
          </div>
        )}

        <ResultCard result={result} />
      </main>
    </div>
  );
}

export default App;
