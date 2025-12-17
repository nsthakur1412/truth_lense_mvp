import React from 'react';
import { VerdictBadge } from './VerdictBadge';
import { ExternalLink, BarChart2 } from 'lucide-react';
import './ResultCard.css';

export function ResultCard({ result }) {
    if (!result) return null;

    return (
        <div className="card result-card animate-in">
            <div className="result-header">
                <div className="claim-section">
                    <h3 className="section-label">ANALYZED CLAIM</h3>
                    <p className="claim-text">"{result.extracted_claim}"</p>
                </div>
                <div className="verdict-section">
                    <VerdictBadge verdict={result.verdict} />
                </div>
            </div>

            <div className="confidence-section">
                <div className="confidence-label">
                    <BarChart2 size={16} />
                    <span>Confidence Score: <strong>{result.confidence_score}/100</strong></span>
                </div>
                <div className="confidence-bar-bg">
                    <div
                        className="confidence-bar-fill"
                        style={{
                            width: `${result.confidence_score}%`,
                            backgroundColor: result.confidence_score > 70 ? 'var(--success)' : result.confidence_score > 40 ? 'var(--warning)' : 'var(--danger)'
                        }}
                    />
                </div>
            </div>

            <div className="explanation-section">
                <h3 className="section-label">EXPLANATION</h3>
                <p className="short-expl">{result.short_explanation}</p>
                <p className="long-expl">{result.long_explanation}</p>
            </div>

            {result.evidence && result.evidence.length > 0 && (
                <div className="evidence-section">
                    <h3 className="section-label">EVIDENCE SOURCES</h3>
                    <ul className="evidence-list">
                        {result.evidence.map((item, index) => (
                            <li key={index} className="evidence-item">
                                <div className="evidence-meta">
                                    <span className="evidence-source">{item.source}</span>
                                    {item.date && <span className="evidence-date">• {item.date}</span>}
                                </div>
                                {item.url && (
                                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="evidence-link">
                                        View Source <ExternalLink size={12} />
                                    </a>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {result.limitations && (
                <div className="limitations-section">
                    <p className="limitations-text">⚠️ {result.limitations}</p>
                </div>
            )}
        </div>
    );
}
