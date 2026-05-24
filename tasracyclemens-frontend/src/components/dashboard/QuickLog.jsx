import { useState } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { useDailyLog } from '../../hooks/useDailyLog';
import { useNotifications } from '../../hooks/useNotifications';
import { FiEdit3, FiCheck } from 'react-icons/fi';

export const QuickLog = ({ todayLog }) => {
    const [flow, setFlow] = useState(todayLog?.period_flow || 'NONE');
    const [mood, setMood] = useState(todayLog?.mood || null);
    const [saving, setSaving] = useState(false);
    const { saveLog } = useDailyLog();
    const { notify } = useNotifications();

    const flows = [
        { value: 'NONE', label: 'Aucun', emoji: '⚪' },
        { value: 'SPOTTING', label: 'Spotting', emoji: '🟤' },
        { value: 'LIGHT', label: 'Léger', emoji: '🟡' },
        { value: 'MEDIUM', label: 'Moyen', emoji: '🟠' },
        { value: 'HEAVY', label: 'Abondant', emoji: '🔴' }
    ];

    const moods = [
        { value: 'HAPPY', emoji: '😊' },
        { value: 'CALM', emoji: '😌' },
        { value: 'NEUTRAL', emoji: '😐' },
        { value: 'IRRITATED', emoji: '😤' },
        { value: 'TIRED', emoji: '😴' },
        { value: 'SAD', emoji: '😢' }
    ];

    const handleSave = async () => {
        setSaving(true);
        try {
            await saveLog({ period_flow: flow, mood, log_date: new Date().toISOString().split('T')[0] });
            notify('Journal enregistré !', 'success');
        } catch (error) {
            notify('Erreur d\'enregistrement', 'error');
        } finally {
            setSaving(false);
        }
    };

    return (
        <Card title="Saisie rapide" icon={<FiEdit3 />}>
            <div className="quicklog-section">
                <p className="quicklog-label">Flux</p>
                <div className="quicklog-options">
                    {flows.map(f => (
                        <button key={f.value} className={`quicklog-btn ${flow === f.value ? 'active' : ''}`}
                                onClick={() => setFlow(f.value)} title={f.label}>
                            <span className="quicklog-emoji">{f.emoji}</span>
                        </button>
                    ))}
                </div>
            </div>
            <div className="quicklog-section">
                <p className="quicklog-label">Humeur</p>
                <div className="quicklog-options">
                    {moods.map(m => (
                        <button key={m.value} className={`quicklog-btn ${mood === m.value ? 'active' : ''}`}
                                onClick={() => setMood(m.value)} title={m.value}>
                            <span className="quicklog-emoji">{m.emoji}</span>
                        </button>
                    ))}
                </div>
            </div>
            <Button icon={<FiCheck />} onClick={handleSave} disabled={saving} fullWidth>
                {saving ? 'Enregistrement...' : 'Enregistrer'}
            </Button>
            <style>{`
                .quicklog-section { margin-bottom: 16px; }
                .quicklog-label { font-size: var(--font-size-sm); color: var(--text-secondary); margin-bottom: 8px; }
                .quicklog-options { display: flex; gap: 8px; flex-wrap: wrap; }
                .quicklog-btn { background: var(--bg-primary); border: 2px solid transparent; border-radius: var(--radius-md); padding: 8px; cursor: pointer; transition: var(--transition); }
                .quicklog-btn:hover { background: var(--primary-light); }
                .quicklog-btn.active { border-color: var(--primary); background: var(--primary-light); transform: scale(1.1); }
                .quicklog-emoji { font-size: 1.3rem; }
            `}</style>
        </Card>
    );
};