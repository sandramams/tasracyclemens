import { Card } from '../ui/Card';
import { FiDroplet } from 'react-icons/fi';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export const CycleCard = ({ cycle, predictions, daysUntilPeriod }) => {
    const phases = [
        { name: 'Phase menstruelle', days: 'J1-J5', color: '#FFB8B8', emoji: '🔴' },
        { name: 'Phase folliculaire', days: 'J6-J13', color: '#A8D8EA', emoji: '🔵' },
        { name: 'Ovulation', days: 'J14', color: '#FFD4B8', emoji: '🟠' },
        { name: 'Phase lutéale', days: 'J15-J28', color: '#D4A5C8', emoji: '🟣' }
    ];

    const currentDay = cycle ? Math.ceil((new Date() - new Date(cycle.start_date)) / (1000 * 60 * 60 * 24)) : null;
    
    let currentPhaseIndex = 0;
    if (currentDay > 14) currentPhaseIndex = 3;
    else if (currentDay > 13) currentPhaseIndex = 2;
    else if (currentDay > 5) currentPhaseIndex = 1;

    return (
        <Card className="cycle-card">
            <div className="cycle-card-header">
                <FiDroplet className="cycle-icon" />
                <div>
                    <h3>Cycle actuel</h3>
                    <p className="cycle-day">Jour {currentDay || '?'}</p>
                </div>
            </div>

            {daysUntilPeriod !== null && (
                <div className="cycle-countdown">
                    <span className="countdown-number">{daysUntilPeriod}</span>
                    <span className="countdown-label">jours avant les prochaines règles</span>
                </div>
            )}

            <div className="phase-indicator">
                {phases.map((phase, i) => (
                    <div key={i} className={`phase-dot ${i === currentPhaseIndex ? 'active' : ''}`} 
                         style={{ '--phase-color': phase.color }}>
                        <span className="phase-emoji">{phase.emoji}</span>
                    </div>
                ))}
            </div>

            <div className="phase-info">
                <span style={{ color: phases[currentPhaseIndex].color }}>
                    {phases[currentPhaseIndex].emoji} {phases[currentPhaseIndex].name}
                </span>
                <span className="phase-days">{phases[currentPhaseIndex].days}</span>
            </div>

            <style>{`
                .cycle-card { text-align: center; }
                .cycle-card-header { display: flex; align-items: center; gap: 12px; justify-content: center; margin-bottom: 20px; }
                .cycle-icon { font-size: 2rem; color: var(--error); }
                .cycle-day { font-size: var(--font-size-sm); color: var(--text-muted); }
                .cycle-countdown { background: var(--primary-light); border-radius: var(--radius-lg); padding: 16px; margin-bottom: 20px; }
                .countdown-number { font-size: 2.5rem; font-weight: 700; color: var(--primary-dark); }
                .countdown-label { display: block; font-size: var(--font-size-sm); color: var(--text-secondary); }
                .phase-indicator { display: flex; justify-content: center; gap: 12px; margin-bottom: 16px; }
                .phase-dot { width: 36px; height: 36px; border-radius: 50%; background: var(--bg-primary); display: flex; align-items: center; justify-content: center; transition: var(--transition); }
                .phase-dot.active { background: var(--phase-color); transform: scale(1.2); }
                .phase-emoji { font-size: 1rem; }
                .phase-info { font-size: var(--font-size-sm); font-weight: 500; }
                .phase-days { display: block; color: var(--text-muted); font-size: var(--font-size-xs); }
            `}</style>
        </Card>
    );
};