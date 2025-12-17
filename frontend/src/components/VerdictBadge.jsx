import React from 'react';
import { CheckCircle, AlertTriangle, XCircle, HelpCircle, FileQuestion } from 'lucide-react';

const VERDICT_CONFIG = {
    'True': { color: 'var(--success)', icon: CheckCircle, label: 'True' },
    'Partially True': { color: 'var(--warning)', icon: AlertTriangle, label: 'Partially True' },
    'Misleading': { color: 'var(--danger)', icon: XCircle, label: 'Misleading' },
    'Unsupported': { color: 'var(--text-secondary)', icon: HelpCircle, label: 'Unsupported' },
    'Context Missing': { color: 'var(--warning)', icon: FileQuestion, label: 'Context Missing' },
    'default': { color: 'var(--text-secondary)', icon: HelpCircle, label: 'Unknown' }
};

export function VerdictBadge({ verdict }) {
    const config = VERDICT_CONFIG[verdict] || VERDICT_CONFIG['default'];
    const Icon = config.icon;

    const style = {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.5rem 1rem',
        borderRadius: '999px',
        backgroundColor: `${config.color}20`, // 20% opacity
        color: config.color,
        border: `1px solid ${config.color}`,
        fontWeight: '600',
        fontSize: '0.875rem'
    };

    return (
        <span style={style}>
            <Icon size={16} />
            {config.label}
        </span>
    );
}
