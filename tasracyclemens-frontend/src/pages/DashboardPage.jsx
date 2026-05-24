// ==========================================
// src/pages/DashboardPage.jsx
// FRONTEND UNIQUEMENT - Aucune logique métier
// Langue : Français
// ==========================================

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useCycle } from '../hooks/useCycle';
import { useDailyLog } from '../hooks/useDailyLog';
import { useNotifications } from '../hooks/useNotifications';
import {
    FiCalendar, FiEdit3, FiDroplet, FiHeart, FiMoon,
    FiPlus, FiCheck, FiChevronRight, FiBarChart2,
    FiThermometer, FiSmile, FiEye, FiTrendingUp
} from 'react-icons/fi';
import { format, differenceInDays, isWithinInterval } from 'date-fns';
import { fr } from 'date-fns/locale';

// ==========================================
// CONSTANTES
// ==========================================
const LABELS_FLUX = {
    'NONE': 'Aucun', 'SPOTTING': 'Spotting', 'LIGHT': 'Léger', 'MEDIUM': 'Moyen', 'HEAVY': 'Abondant'
};
const EMOJIS_FLUX = {
    'NONE': '⚪', 'SPOTTING': '🟤', 'LIGHT': '🟡', 'MEDIUM': '🟠', 'HEAVY': '🔴'
};
const LABELS_HUMEUR = {
    'HAPPY': 'Heureuse', 'CALM': 'Calme', 'NEUTRAL': 'Neutre',
    'IRRITATED': 'Irritée', 'TIRED': 'Fatiguée', 'SAD': 'Triste'
};
const EMOJIS_HUMEUR = {
    'HAPPY': '😊', 'CALM': '😌', 'NEUTRAL': '😐',
    'IRRITATED': '😤', 'TIRED': '😴', 'SAD': '😢'
};

// ==========================================
// COMPOSANT PRINCIPAL
// ==========================================
export const DashboardPage = () => {
    const { user } = useAuth();
    const { currentCycle, predictions, stats, loading, addCycle } = useCycle();
    const { todayLog, loadToday, loadMonth, saveLog } = useDailyLog();
    const { notify } = useNotifications();
    const navigate = useNavigate();

    // États locaux
    const [quickMood, setQuickMood] = useState(null);
    const [quickFlow, setQuickFlow] = useState('NONE');
    const [showAddCycle, setShowAddCycle] = useState(false);
    const [newCycleDate, setNewCycleDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [saving, setSaving] = useState(false);
    const [showJournalDetail, setShowJournalDetail] = useState(false);

    // Chargement initial
    useEffect(() => {
        loadToday();
        loadMonth(new Date().getFullYear(), new Date().getMonth() + 1);
    }, []);

    // Affichage chargement
    if (loading) {
        return (
            <div style={styles.loading.container}>
                <div style={styles.loading.spinner}></div>
                <p style={styles.loading.text}>Chargement...</p>
            </div>
        );
    }

    // Calculs d'affichage (PAS de logique métier)
    const today = new Date();
    const daysUntilPeriod = predictions?.predicted_period_start
        ? differenceInDays(new Date(predictions.predicted_period_start), today) : null;
    const cycleDay = currentCycle?.start_date
        ? differenceInDays(today, new Date(currentCycle.start_date)) + 1 : null;
    const isFertile = predictions?.fertile_window_start && predictions?.fertile_window_end
        ? isWithinInterval(today, {
            start: new Date(predictions.fertile_window_start),
            end: new Date(predictions.fertile_window_end)
        }) : false;
    const phaseInfo = getPhaseInfo(cycleDay);

    // Handlers (appellent le backend via les hooks)
    const handleQuickSave = async () => {
        setSaving(true);
        try {
            await saveLog({
                period_flow: quickFlow,
                mood: quickMood,
                log_date: format(today, 'yyyy-MM-dd')
            });
            notify('✅ Journal enregistré !', 'success');
        } catch (err) {
            notify('❌ Erreur', 'error');
        } finally {
            setSaving(false);
        }
    };

    const handleAddCycle = async () => {
        try {
            await addCycle({ start_date: newCycleDate });
            notify('🌸 Cycle ajouté !', 'success');
            setShowAddCycle(false);
        } catch (err) {
            notify('❌ Erreur', 'error');
        }
    };

    // Stats rapides
    const quickStats = [
        { label: 'Cycles', value: stats?.total_cycles || 0, icon: '🔄', color: '#D4A5C8' },
        { label: 'Moyenne', value: stats?.avg_cycle_length ? `${stats.avg_cycle_length}j` : '-', icon: '📅', color: '#A8D8EA' },
        { label: 'Règles', value: stats?.avg_period_length ? `${stats.avg_period_length}j` : '-', icon: '🩸', color: '#FF8B8B' },
        { label: 'Aujourd\'hui', value: `J${cycleDay || '?'}`, icon: '📍', color: '#B5E8C3' }
    ];

    // ==========================================
    // RENDU
    // ==========================================
    return (
        <div style={styles.container}>

            {/* EN-TÊTE */}
            <EnTete
                user={user}
                today={today}
                phaseInfo={phaseInfo}
                onAddCycle={() => setShowAddCycle(true)}
                onGoJournal={() => navigate('/daily-log')}
                onGoCalendar={() => navigate('/calendar')}
            />

            {/* GRILLE PRINCIPALE */}
            <div style={styles.grid}>

                {/* COLONNE GAUCHE */}
                <div style={styles.leftColumn}>

                    {/* Carte Cycle Actuel */}
                    <CycleCard
                        phaseInfo={phaseInfo}
                        cycleDay={cycleDay}
                        daysUntilPeriod={daysUntilPeriod}
                    />

                    {/* Carte Journal du jour */}
                    <JournalCard
                        today={today}
                        todayLog={todayLog}
                        quickFlow={quickFlow}
                        quickMood={quickMood}
                        showDetail={showJournalDetail}
                        saving={saving}
                        onFlowChange={setQuickFlow}
                        onMoodChange={setQuickMood}
                        onToggleDetail={() => setShowJournalDetail(!showJournalDetail)}
                        onSave={handleQuickSave}
                    />
                </div>

                {/* COLONNE DROITE */}
                <div style={styles.rightColumn}>

                    {/* Cercle du cycle */}
                    <CercleCycle cycleDay={cycleDay} phaseInfo={phaseInfo} isFertile={isFertile} />

                    {/* Carte Fertilité */}
                    <FertiliteCard predictions={predictions} isFertile={isFertile} />

                    {/* Mini Statistiques */}
                    <MiniStats stats={quickStats} onViewMore={() => navigate('/stats')} />

                    {/* Actions rapides */}
                    <ActionsRapides
                        onCalendar={() => navigate('/calendar')}
                        onJournal={() => navigate('/daily-log')}
                        onStats={() => navigate('/stats')}
                        onProfile={() => navigate('/profile')}
                    />
                </div>
            </div>

            {/* MODAL AJOUT CYCLE */}
            {showAddCycle && (
                <ModalAjoutCycle
                    date={newCycleDate}
                    onDateChange={setNewCycleDate}
                    onSave={handleAddCycle}
                    onClose={() => setShowAddCycle(false)}
                />
            )}
        </div>
    );
};

// ==========================================
// SOUS-COMPOSANTS
// ==========================================

const EnTete = ({ user, today, phaseInfo, onAddCycle, onGoJournal, onGoCalendar }) => (
    <div style={styles.enTete.container}>
        <div style={styles.enTete.deco1}>🌸</div>
        <div style={styles.enTete.deco2}>🌺</div>
        <div style={styles.enTete.content}>
            <p style={styles.enTete.date}>{format(today, 'EEEE d MMMM yyyy', { locale: fr })}</p>
            <h1 style={styles.enTete.titre}>Bonjour {user?.name?.split(' ')[0]} <span>🌸</span></h1>
            <p style={styles.enTete.message}>{phaseInfo.message}</p>
        </div>
        <div style={styles.enTete.actions}>
            <BoutonHeader actif onClick={onAddCycle}><FiPlus size={18} /> Cycle</BoutonHeader>
            <BoutonHeader onClick={onGoJournal}><FiEdit3 size={18} /> Journal</BoutonHeader>
            <BoutonHeader onClick={onGoCalendar}><FiCalendar size={18} /> Calendrier</BoutonHeader>
        </div>
    </div>
);

const CycleCard = ({ phaseInfo, cycleDay, daysUntilPeriod }) => (
    <div style={styles.card}>
        <div style={styles.cycleCard.header}>
            <div>
                <p style={styles.cycleCard.label}>CYCLE ACTUEL</p>
                <h2 style={styles.cycleCard.phase}>{phaseInfo.name} <span>{phaseInfo.emoji}</span></h2>
                <p style={styles.cycleCard.day}>Jour {cycleDay || '?'} / 28</p>
            </div>
            {daysUntilPeriod !== null && (
                <div style={styles.cycleCard.countdown}>
                    <span style={styles.cycleCard.countdownNumber}>{daysUntilPeriod}</span>
                    <span style={styles.cycleCard.countdownLabel}>jours avant les prochaines règles</span>
                </div>
            )}
        </div>

        {/* Barre de progression */}
        <div style={styles.cycleCard.progressBar}>
            <div style={styles.cycleCard.progressLabels}>
                {['J1', 'J5', 'J14', 'J28'].map(l => <span key={l}>{l}</span>)}
            </div>
            <div style={styles.cycleCard.progressTrack}>
                <div style={{ ...styles.cycleCard.progressSegment, flex: '0 0 17%', background: cycleDay && cycleDay <= 5 ? '#FF8B8B' : '#FFE8E8' }}></div>
                <div style={{ ...styles.cycleCard.progressSegment, flex: '0 0 28%', background: cycleDay && cycleDay > 5 && cycleDay <= 13 ? '#A8D8EA' : '#E8F4F8' }}></div>
                <div style={{ ...styles.cycleCard.progressSegment, flex: '0 0 4%', background: cycleDay === 14 ? '#FF8C42' : '#FFF0E8' }}></div>
                <div style={{ ...styles.cycleCard.progressSegment, flex: '0 0 51%', background: cycleDay && cycleDay > 14 ? '#D4A5C8' : '#F0E0EC' }}></div>
            </div>
            {cycleDay && <IndicateurPosition cycleDay={cycleDay} />}
        </div>

        {/* Phases */}
        <div style={styles.cycleCard.phases}>
            {[
                { nom: 'Règles', jours: 'J1-5', emoji: '🔴', couleur: '#FF8B8B' },
                { nom: 'Folliculaire', jours: 'J6-13', emoji: '🔵', couleur: '#A8D8EA' },
                { nom: 'Ovulation', jours: 'J14', emoji: '🟠', couleur: '#FFB88C' },
                { nom: 'Lutéale', jours: 'J15-28', emoji: '🟣', couleur: '#D4A5C8' }
            ].map(p => (
                <PhaseItem key={p.nom} {...p} active={phaseInfo.name === p.nom} />
            ))}
        </div>
    </div>
);

const JournalCard = ({ today, todayLog, quickFlow, quickMood, showDetail, saving, onFlowChange, onMoodChange, onToggleDetail, onSave }) => (
    <div style={styles.card}>
        {/* En-tête */}
        <div style={styles.journalCard.header}>
            <div style={styles.journalCard.titleRow}>
                <div style={styles.journalCard.icon}><FiEdit3 style={{ color: '#7BB5CC', fontSize: '1.3rem' }} /></div>
                <div>
                    <h3>📝 Journal du jour</h3>
                    <p>{format(today, 'd MMMM yyyy', { locale: fr })}</p>
                </div>
            </div>
            {todayLog?.log_date && (
                <button onClick={onToggleDetail} style={styles.journalCard.detailBtn}>
                    {showDetail ? 'Masquer' : 'Détails'} <FiEye size={14} />
                </button>
            )}
        </div>

        {/* Contenu journal */}
        {todayLog?.log_date ? (
            <div>
                <div style={styles.journalCard.badges}>
                    <Badge bg="#FFE8E8" color="#FF8B8B" icone={<FiDroplet size={14} />}>
                        {EMOJIS_FLUX[todayLog.period_flow]} {LABELS_FLUX[todayLog.period_flow]}
                    </Badge>
                    {todayLog.mood && (
                        <Badge bg="#F0E8F8" color="#B0889E" icone={<FiSmile size={14} />}>
                            {EMOJIS_HUMEUR[todayLog.mood]} {LABELS_HUMEUR[todayLog.mood]}
                        </Badge>
                    )}
                    {todayLog.temperature && (
                        <Badge bg="#FFF0E8" color="#FF8C42" icone={<FiThermometer size={14} />}>
                            {todayLog.temperature}°C
                        </Badge>
                    )}
                    {todayLog.sleep_hours && (
                        <Badge bg="#E8F0F8" color="#7BB5CC" icone={<FiMoon size={14} />}>
                            {todayLog.sleep_hours}h
                        </Badge>
                    )}
                </div>

                {showDetail && <JournalDetail log={todayLog} />}
            </div>
        ) : (
            <p style={styles.journalCard.empty}>Pas encore de journal aujourd'hui</p>
        )}

        {/* Saisie rapide */}
        <div style={styles.journalCard.quickLog}>
            <p style={styles.journalCard.quickLogTitle}>⚡ Saisie rapide</p>

            <div style={styles.chips}>
                {Object.entries(EMOJIS_FLUX).map(([v, e]) => (
                    <Chip key={v} actif={quickFlow === v} onClick={() => onFlowChange(v)}>
                        {e} {v === 'NONE' ? 'Aucun' : v === 'SPOTTING' ? 'Spot.' : v === 'LIGHT' ? 'Léger' : v === 'MEDIUM' ? 'Moyen' : 'Abond.'}
                    </Chip>
                ))}
            </div>

            <div style={styles.chips}>
                {Object.entries(EMOJIS_HUMEUR).map(([v, e]) => (
                    <Chip key={v} actif={quickMood === v} onClick={() => onMoodChange(v)} grand>
                        {e}
                    </Chip>
                ))}
            </div>

            <button onClick={onSave} disabled={saving} style={styles.journalCard.saveBtn}>
                <FiCheck /> {saving ? '...' : 'Enregistrer'}
            </button>
        </div>
    </div>
);

const CercleCycle = ({ cycleDay, phaseInfo, isFertile }) => (
    <div style={{ ...styles.card, textAlign: 'center', padding: '28px 20px' }}>
        <div style={styles.cercleCycle.circle}>
            <svg style={styles.cercleCycle.svg}>
                <circle cx="65" cy="65" r="59" fill="none" stroke="#F0E8ED" strokeWidth="4" />
                {cycleDay && (
                    <circle cx="65" cy="65" r="59" fill="none" stroke={phaseInfo.color} strokeWidth="4"
                        strokeDasharray={`${(cycleDay / 28) * 371} 371`} strokeLinecap="round" />
                )}
            </svg>
            <span style={{ ...styles.cercleCycle.day, color: phaseInfo.color }}>{cycleDay || '?'}</span>
            <span style={styles.cercleCycle.label}>jours</span>
        </div>
        <p style={styles.cercleCycle.phaseName}>{phaseInfo.emoji} {phaseInfo.name}</p>
        {isFertile && <p style={styles.cercleCycle.fertile}>✨ Période fertile</p>}
    </div>
);

const FertiliteCard = ({ predictions, isFertile }) => (
    <div style={styles.card}>
        <div style={styles.fertiliteCard.header}>
            <div style={{ ...styles.fertiliteCard.icon, background: isFertile ? '#FFF0E0' : '#E8F4F8' }}>
                <FiHeart style={{ color: isFertile ? '#FF8C42' : '#7BB5CC' }} />
            </div>
            <h3>Fenêtre fertile</h3>
        </div>
        {predictions?.predicted_ovulation_date ? (
            <div style={styles.fertiliteCard.dates}>
                <FertileRow label="Début" date={predictions.fertile_window_start} />
                <FertileRow label="🥚 Ovulation" date={predictions.predicted_ovulation_date} highlight />
                <FertileRow label="Fin" date={predictions.fertile_window_end} />
            </div>
        ) : (
            <p style={styles.fertiliteCard.empty}>Ajoutez des cycles</p>
        )}
    </div>
);

const MiniStats = ({ stats, onViewMore }) => (
    <div style={styles.card}>
        <h3 style={styles.miniStats.title}><FiBarChart2 style={{ color: '#7BC88F' }} /> Statistiques</h3>
        <div style={styles.miniStats.grid}>
            {stats.map((s, i) => (
                <div key={i} style={styles.miniStats.item}>
                    <span style={{ fontSize: '1.5rem' }}>{s.icon}</span>
                    <p style={{ ...styles.miniStats.value, color: s.color }}>{s.value}</p>
                    <p style={styles.miniStats.label}>{s.label}</p>
                </div>
            ))}
        </div>
        <button onClick={onViewMore} style={styles.miniStats.btn}>
            <FiTrendingUp size={16} /> Voir plus de stats
        </button>
    </div>
);

const ActionsRapides = ({ onCalendar, onJournal, onStats, onProfile }) => (
    <div style={styles.actionsRapides}>
        {[
            { label: 'Calendrier', icon: '📅', onClick: onCalendar, bg: '#FDF0F7' },
            { label: 'Journal', icon: '📝', onClick: onJournal, bg: '#E8F4F8' },
            { label: 'Stats', icon: '📊', onClick: onStats, bg: '#E8F8EC' },
            { label: 'Profil', icon: '👤', onClick: onProfile, bg: '#F5F0F8' }
        ].map(a => (
            <button key={a.label} onClick={a.onClick} style={{ ...styles.actionsRapides.btn, background: a.bg }}>
                <span>{a.icon}</span> {a.label}
            </button>
        ))}
    </div>
);

const ModalAjoutCycle = ({ date, onDateChange, onSave, onClose }) => (
    <div onClick={onClose} style={styles.modal.overlay}>
        <div onClick={e => e.stopPropagation()} style={styles.modal.content}>
            <h3>Ajouter un cycle</h3>
            <p>Date de début des règles</p>
            <input type="date" value={date} onChange={e => onDateChange(e.target.value)} style={styles.modal.input} />
            <div style={styles.modal.actions}>
                <button onClick={onSave} style={styles.modal.saveBtn}>Enregistrer</button>
                <button onClick={onClose} style={styles.modal.cancelBtn}>Annuler</button>
            </div>
        </div>
    </div>
);

// ==========================================
// COMPOSANTS ATOMIQUES
// ==========================================

const Badge = ({ bg, color, icone, children }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 16px', borderRadius: 20, background: bg, color, fontSize: '0.85rem', fontWeight: 500 }}>
        {icone} {children}
    </div>
);

const Chip = ({ actif, onClick, children, grand }) => (
    <button onClick={onClick} style={{
        padding: grand ? '6px 10px' : '6px 14px', borderRadius: 20,
        border: actif ? '2px solid #D4A5C8' : '2px solid #E8D5E0',
        background: actif ? '#FDF0F7' : 'white',
        cursor: 'pointer', fontSize: grand ? '1.3rem' : '0.8rem',
        fontWeight: actif ? 600 : 400, color: '#4A3F47', transition: 'all 0.2s'
    }}>
        {children}
    </button>
);

const BoutonHeader = ({ actif, onClick, children }) => (
    <button onClick={onClick} style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '12px 24px', borderRadius: 30,
        background: actif ? '#D4A5C8' : 'white',
        color: actif ? 'white' : '#B0889E',
        border: actif ? 'none' : '2px solid #D4A5C8',
        fontWeight: 600, cursor: 'pointer', fontSize: '0.95rem',
        boxShadow: actif ? '0 4px 12px rgba(180,140,160,0.3)' : 'none'
    }}>
        {children}
    </button>
);

const PhaseItem = ({ nom, jours, emoji, couleur, active }) => (
    <div style={{ textAlign: 'center' }}>
        <div style={{
            width: 48, height: 48, borderRadius: '50%',
            background: active ? couleur : '#F5F0F3',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 8px', fontSize: '1.1rem',
            transform: active ? 'scale(1.15)' : 'scale(1)',
            boxShadow: active ? `0 4px 16px ${couleur}40` : 'none',
            transition: 'all 0.3s'
        }}>{emoji}</div>
        <p style={{ fontSize: '0.8rem', fontWeight: 600, margin: 0 }}>{nom}</p>
        <p style={{ fontSize: '0.7rem', color: '#B0A5AB', margin: 0 }}>{jours}</p>
    </div>
);

const IndicateurPosition = ({ cycleDay }) => (
    <div style={{ position: 'relative', height: 20, marginTop: 6 }}>
        <div style={{
            position: 'absolute', left: `${Math.min((cycleDay / 28) * 100, 100)}%`,
            transform: 'translateX(-50%)', top: 2,
            width: 18, height: 18, background: '#D4A5C8',
            borderRadius: '50%', border: '3px solid white',
            boxShadow: '0 2px 8px rgba(180,140,160,0.4)'
        }}></div>
    </div>
);

const JournalDetail = ({ log }) => (
    <div style={{ background: '#FDF6F9', borderRadius: 16, padding: 20, marginTop: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: 16 }}>
            <DetailItem icone="⚖️" label="Poids" valeur={log.weight ? `${log.weight} kg` : '-'} />
            <DetailItem icone="🌡️" label="Température" valeur={log.temperature ? `${log.temperature}°C` : '-'} />
            <DetailItem icone="😴" label="Sommeil" valeur={log.sleep_hours ? `${log.sleep_hours}h` : '-'} />
            <DetailItem icone="💤" label="Qualité" valeur={log.sleep_quality || '-'} />
        </div>
        {log.symptoms?.length > 0 && (
            <div style={{ marginTop: 16 }}>
                <p style={{ fontSize: '0.8rem', color: '#8B7E84', marginBottom: 8 }}>Symptômes :</p>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {log.symptoms.map((s, i) => (
                        <span key={i} style={{ padding: '4px 14px', borderRadius: 20, background: '#FFE8E8', color: '#FF8B8B', fontSize: '0.8rem', fontWeight: 500 }}>{s.name}</span>
                    ))}
                </div>
            </div>
        )}
        {log.notes && (
            <div style={{ marginTop: 16, padding: 14, background: '#FFFDF5', borderRadius: 10, borderLeft: '3px solid #FFD700' }}>
                <p style={{ fontSize: '0.85rem', color: '#8B7E84', fontStyle: 'italic', margin: 0 }}>"{log.notes}"</p>
            </div>
        )}
    </div>
);

const DetailItem = ({ icone, label, valeur }) => (
    <div style={{ textAlign: 'center' }}>
        <span style={{ fontSize: '1.3rem' }}>{icone}</span>
        <p style={{ fontSize: '0.75rem', color: '#8B7E84', margin: '2px 0' }}>{label}</p>
        <p style={{ fontWeight: 600, color: '#4A3F47', margin: 0, fontSize: '0.9rem' }}>{valeur}</p>
    </div>
);

const FertileRow = ({ label, date, highlight }) => (
    <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: 10, background: highlight ? '#FFF0E0' : '#FFF5F0', borderRadius: 10
    }}>
        <span style={{ fontSize: '0.85rem', color: highlight ? '#FF8C42' : '#4A3F47', fontWeight: highlight ? 600 : 400 }}>{label}</span>
        <strong style={{ color: highlight ? '#FF8C42' : '#4A3F47' }}>{date ? format(new Date(date), 'd MMM', { locale: fr }) : '-'}</strong>
    </div>
);

// ==========================================
// HELPER
// ==========================================
function getPhaseInfo(day) {
    if (!day) return { name: 'Inconnue', emoji: '❓', color: '#B0A5AB', message: 'Ajoutez un cycle pour commencer' };
    if (day <= 5) return { name: 'Menstruelle', emoji: '🔴', color: '#FF8B8B', message: 'Prenez soin de vous 💆‍♀️' };
    if (day <= 13) return { name: 'Folliculaire', emoji: '🔵', color: '#A8D8EA', message: 'Votre énergie remonte ⚡' };
    if (day <= 15) return { name: 'Ovulation', emoji: '🟠', color: '#FFB88C', message: 'Pic de fertilité 🥚' };
    return { name: 'Lutéale', emoji: '🟣', color: '#D4A5C8', message: 'Écoutez votre corps 🧘‍♀️' };
}

// ==========================================
// STYLES
// ==========================================
const styles = {
    container: { maxWidth: 1400, margin: '0 auto', padding: '0 24px', fontFamily: "'Segoe UI', system-ui, sans-serif" },

    loading: {
        container: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '70vh', flexDirection: 'column', gap: 16 },
        spinner: { width: 48, height: 48, border: '4px solid #F0E8ED', borderTopColor: '#D4A5C8', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },
        text: { color: '#B0A5AB', fontSize: '1.1rem' }
    },

    enTete: {
        container: { background: 'linear-gradient(135deg, #FDF0F7 0%, #F0E8F8 40%, #E8F4F8 100%)', borderRadius: 28, padding: '36px 44px', marginBottom: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 24, position: 'relative', overflow: 'hidden' },
        deco1: { position: 'absolute', top: -30, right: -20, fontSize: '6rem', opacity: 0.1 },
        deco2: { position: 'absolute', bottom: -20, left: 40, fontSize: '4rem', opacity: 0.08 },
        content: { position: 'relative', zIndex: 1 },
        date: { color: '#B0889E', fontWeight: 500, margin: 0, fontSize: '0.95rem', letterSpacing: 1 },
        titre: { fontSize: '2.2rem', color: '#4A3F47', margin: '6px 0', fontWeight: 700 },
        message: { color: '#8B7E84', margin: 0, fontSize: '1.05rem' },
        actions: { display: 'flex', gap: 12, position: 'relative', zIndex: 1 }
    },

    grid: { display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24, marginBottom: 32 },
    leftColumn: { display: 'flex', flexDirection: 'column', gap: 24 },
    rightColumn: { display: 'flex', flexDirection: 'column', gap: 24 },

    card: { background: 'white', borderRadius: 24, padding: 28, boxShadow: '0 2px 16px rgba(180,140,160,0.08)', border: '1px solid #F0E8ED' },
    chips: { display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 },

    cycleCard: {
        header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 20 },
        label: { color: '#B0A5AB', fontSize: '0.8rem', fontWeight: 500, textTransform: 'uppercase', letterSpacing: 2, margin: 0 },
        phase: { fontSize: '1.6rem', color: '#4A3F47', margin: '6px 0' },
        day: { color: '#8B7E84', margin: 0, fontSize: '0.95rem' },
        countdown: { textAlign: 'center' },
        countdownBg: { background: 'linear-gradient(135deg, #FDF0F7, #FFF0F5)', borderRadius: 20, padding: '20px 32px', border: '2px solid #F0E0EC' },
        countdownNumber: { fontSize: '3rem', fontWeight: 700, color: '#D4A5C8', lineHeight: 1, display: 'block' },
        countdownLabel: { fontSize: '0.85rem', color: '#B0889E', marginTop: 4, display: 'block' },
        progressBar: { marginTop: 28 },
        progressLabels: { display: 'flex', justifyContent: 'space-between', marginBottom: 10 },
        progressTrack: { display: 'flex', gap: 4, height: 12, borderRadius: 6, overflow: 'hidden' },
        progressSegment: { transition: 'all 0.3s' },
        phases: { display: 'flex', justifyContent: 'space-around', marginTop: 28, paddingTop: 24, borderTop: '1px solid #F5F0F3' }
    },

    journalCard: {
        header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
        titleRow: { display: 'flex', alignItems: 'center', gap: 12 },
        icon: { width: 44, height: 44, borderRadius: 14, background: '#E8F0F8', display: 'flex', alignItems: 'center', justifyContent: 'center' },
        detailBtn: { background: 'none', border: 'none', color: '#D4A5C8', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 4 },
        badges: { display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 },
        empty: { color: '#B0A5AB', textAlign: 'center', fontSize: '0.95rem', padding: '20px 0' },
        quickLog: { borderTop: '1px solid #F0E8ED', paddingTop: 20, marginTop: 20 },
        quickLogTitle: { fontSize: '0.85rem', color: '#8B7E84', marginBottom: 12, fontWeight: 500 },
        saveBtn: { width: '100%', padding: 14, borderRadius: 25, background: 'linear-gradient(135deg, #D4A5C8, #B0889E)', color: 'white', border: 'none', fontWeight: 600, fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, boxShadow: '0 4px 12px rgba(180,140,160,0.3)' }
    },

    cercleCycle: {
        circle: { width: 130, height: 130, borderRadius: '50%', background: 'white', boxShadow: '0 4px 20px rgba(180,140,160,0.15)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', border: '3px solid #F0E8ED', margin: '0 auto 16px' },
        svg: { position: 'absolute', width: 130, height: 130, transform: 'rotate(-90deg)' },
        day: { fontSize: '2.5rem', fontWeight: 700, lineHeight: 1 },
        label: { fontSize: '0.7rem', color: '#8B7E84' },
        phaseName: { fontWeight: 600, color: '#4A3F47', margin: 0, fontSize: '1rem' },
        fertile: { color: '#FF8C42', fontSize: '0.85rem', margin: '6px 0 0', fontWeight: 500 }
    },

    fertiliteCard: {
        header: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 },
        icon: { width: 40, height: 40, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' },
        dates: { display: 'flex', flexDirection: 'column', gap: 8 },
        empty: { color: '#B0A5AB', textAlign: 'center', fontSize: '0.85rem', padding: 16 }
    },

    miniStats: {
        title: { display: 'flex', alignItems: 'center', gap: 8, fontSize: '1rem', color: '#4A3F47', marginBottom: 16 },
        grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 },
        item: { background: '#FDF6F9', borderRadius: 12, padding: 14, textAlign: 'center' },
        value: { fontSize: '1.3rem', fontWeight: 700, margin: '4px 0' },
        label: { fontSize: '0.7rem', color: '#8B7E84', margin: 0 },
        btn: { width: '100%', marginTop: 16, padding: 10, borderRadius: 12, background: '#FDF0F7', color: '#D4A5C8', border: 'none', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }
    },

    actionsRapides: {
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10,
        btn: { display: 'flex', alignItems: 'center', gap: 8, padding: 14, borderRadius: 14, border: 'none', cursor: 'pointer', fontWeight: 600, color: '#4A3F47', fontSize: '0.85rem' }
    },

    modal: {
        overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 },
        content: { background: 'white', borderRadius: 24, padding: 32, maxWidth: 440, width: '100%' },
        input: { width: '100%', padding: 14, borderRadius: 12, border: '2px solid #E8D5E0', fontSize: '1rem', marginBottom: 20, outline: 'none' },
        actions: { display: 'flex', gap: 8 },
        saveBtn: { flex: 1, padding: 14, borderRadius: 14, background: '#D4A5C8', color: 'white', border: 'none', fontWeight: 600, cursor: 'pointer', fontSize: '1rem' },
        cancelBtn: { padding: '14px 24px', borderRadius: 14, border: '2px solid #E8D5E0', background: 'white', color: '#8B7E84', cursor: 'pointer' }
    }
};