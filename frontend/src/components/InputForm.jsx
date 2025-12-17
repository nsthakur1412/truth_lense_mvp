import React, { useState } from 'react';
import { Search, Loader2 } from 'lucide-react';
import './InputForm.css';

export function InputForm({ onAnalyze, isLoading }) {
  const [input, setInput] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    onAnalyze(input);
  };

  return (
    <form className="input-form card" onSubmit={handleSubmit}>
      <div className="input-wrapper">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste text or URL (YouTube, News, Twitter) containing a claim..."
          rows={4}
          disabled={isLoading}
        />
      </div>
      <div className="form-footer">
        <button type="submit" className="btn" disabled={!input.trim() || isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="animate-spin" size={20} style={{ marginRight: '8px' }} />
              Analyzing...
            </>
          ) : (
            <>
              <Search size={20} style={{ marginRight: '8px' }} />
              Verify Claim
            </>
          )}
        </button>
      </div>
    </form>
  );
}
