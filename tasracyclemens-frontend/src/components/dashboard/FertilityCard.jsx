import { Card } from '../ui/Card';
import { FiHeart } from 'react-icons/fi';
import { format, differenceInDays } from 'date-fns';
import { fr } from 'date-fns/locale';

export const FertilityCard = ({ predictions }) => {
    if (!predictions?.predicted_ovulation_date) {
        return (
            <Card className="fertility-card">
                <div className="fertility-header">
                    <FiHeart className="fertility-icon" />
                    <h3>Fenêtre fertile</h3>
                </div>
                <p className="fertility-empty">Ajoutez des cycles pour voir vos prédictions de fertilité</p>
                <style>{`
                    .fertility-card { text-align: center; }
                    .fertility-header { display: flex; align-items: center; gap: 8px; justify-content: center; margin-bottom: 12px; }
                    .fertility-icon { color: var(--accent); font-size: 1.5rem; }
                    .fertility-empty { color: var(--text-muted); font-size: var(--font-size-sm); }
                `}</style>
            </Card>
        );
    }

    const ovulationDate = new Date(predictions.predicted_ovulation_date);
    const fertileStart = new Date(predictions.fertile_window_start);
    const fertileEnd = new Date(predictions.fertile_window_end);
    const today = new Date();
    const isFertile = today >= fertileStart && today <= fertileEnd;

    return (
        <Card className="fertility-card">
            <div className="fertility-header">
                <FiHeart className="fertility-icon" style={{ color: isFertile ? 'var(--accent)' : 'var(--secondary)' }} />
                <h3>Fenêtre fertile</h3>
            </div>
            
            {isFertile && <div className="fertility-alert">✨ Vous êtes dans votre période fertile !</div>}
            
            <div className="fertility-dates">
                <div className="fertility-date-item">
                    <span className="fertility-label">Début</span>
                    <span className="fertility-value">{format(fertileStart, 'd MMM', { locale: fr })}</span>
                </div>
                <div className="fertility-date-item">
                    <span className="fertility-label">Ovulation</span>
                    <span className="fertility-value ovulation">🥚 {format(ovulationDate, 'd MMM', { locale: fr })}</span>
                </div>
                <div className="fertility-date-item">
                    <span className="fertility-label">Fin</span>
                    <span className="fertility-value">{format(fertileEnd, 'd MMM', { locale: fr })}</span>
                </div>
            </div>
            
            <div className="fertility-confidence">
                Confiance : {Math.round((predictions.confidence_score || 0) * 100)}%
            </div>

            <style>{`
                .fertility-card { text-align: center; }
                .fertility-header { display: flex; align-items: center; gap: 8px; justify-content: center; margin-bottom: 12px; }
                .fertility-icon { font-size: 1.5rem; }
                .fertility-alert { background: var(--accent-light); color: var(--text-primary); padding: 8px 12px; border-radius: var(--radius-md); font-size: var(--font-size-sm); margin-bottom: 16px; animation: pulse 2s infinite; }
                .fertility-dates { display: flex; justify-content: space-around; margin-bottom: 16px; }
                .fertility-date-item { text-align: center; }
                .fertility-label { font-size: var(--font-size-xs); color: var(--text-muted); display: block; }
                .fertility-value { font-weight: 600; font-size: var(--font-size-sm); }
                .ovulation { color: var(--accent); }
                .fertility-confidence { font-size: var(--font-size-xs); color: var(--text-muted); }
            `}</style>
        </Card>
    );
};