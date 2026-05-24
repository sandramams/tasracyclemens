// ==========================================
// src/pages/CalendarPage.jsx
// FRONTEND UNIQUEMENT - Aucune logique métier
// ==========================================

import { useState, useEffect, useCallback } from 'react';
import { useCycle } from '../hooks/useCycle';
import { useNotifications } from '../hooks/useNotifications';
import {
    FiChevronLeft, FiChevronRight, FiPlus, FiSave, FiTrash2,
    FiGrid, FiCalendar
} from 'react-icons/fi';
import {
    format, startOfMonth, endOfMonth, startOfWeek, endOfWeek,
    addDays, isSameDay, isSameMonth, addMonths, subMonths,
    isToday, differenceInDays
} from 'date-fns';
import { fr } from 'date-fns/locale';

// ==========================================
// CONSTANTES
// ==========================================
const MOIS_FR = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const JOURS_FR = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

// ==========================================
// COMPOSANT PRINCIPAL
// ==========================================
export const CalendarPage = () => {

    // ===== ÉTAT LOCAL =====
    const [viewMode, setViewMode] = useState('month'); // 'month' | 'year'
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
    const [selectedDate, setSelectedDate] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [editingCycle, setEditingCycle] = useState(null);
    const [flowType, setFlowType] = useState('LIGHT'); // 'LIGHT' | 'MEDIUM' | 'HEAVY'
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(false);

    // ===== HOOKS (backend via contexte) =====
    const {
        currentCycle, predictions, cycles,
        addCycle, updateCycle, deleteCycle, loadAll
    } = useCycle();
    const { notify } = useNotifications();

    // ===== RECHARGER LES DONNÉES =====
    const refreshData = useCallback(async () => {
        await loadAll();
    }, [loadAll]);

    useEffect(() => {
        refreshData();
    }, []);

    // ==========================================
    // CALCUL DES JOURS SPÉCIAUX (affichage uniquement)
    // ==========================================

    // Jours de règles réels
    const periodDaysMap = {};
    cycles?.forEach(c => {
        if (c.start_date) {
            const start = new Date(c.start_date);
            const end = c.end_date ? new Date(c.end_date) : addDays(start, (c.period_length || 5) - 1);
            let d = start;
            while (d <= end) {
                periodDaysMap[format(d, 'yyyy-MM-dd')] = { type: 'period', cycle: c };
                d = addDays(d, 1);
            }
        }
    });

    // Prochaines règles prédites
    const predictedPeriodDays = {};
    if (predictions?.predicted_period_start) {
        const start = new Date(predictions.predicted_period_start);
        const len = predictions.predicted_period_end
            ? differenceInDays(new Date(predictions.predicted_period_end), start) + 1
            : (currentCycle?.period_length || 5);
        for (let i = 0; i < len; i++) {
            const ds = format(addDays(start, i), 'yyyy-MM-dd');
            if (!periodDaysMap[ds]) predictedPeriodDays[ds] = { type: 'predicted' };
        }
    }

    // Fenêtre fertile
    const fertileDaysMap = {};
    if (predictions?.fertile_window_start && predictions?.fertile_window_end) {
        let d = new Date(predictions.fertile_window_start);
        const end = new Date(predictions.fertile_window_end);
        while (d <= end) {
            const ds = format(d, 'yyyy-MM-dd');
            if (!periodDaysMap[ds] && !predictedPeriodDays[ds]) fertileDaysMap[ds] = { type: 'fertile' };
            d = addDays(d, 1);
        }
    }

    // Jour d'ovulation
    if (predictions?.predicted_ovulation_date) {
        const ds = predictions.predicted_ovulation_date;
        if (!periodDaysMap[ds] && !predictedPeriodDays[ds]) fertileDaysMap[ds] = { type: 'ovulation' };
    }

    // ==========================================
    // HANDLERS (appellent le contexte → backend)
    // ==========================================

    const handleDayClick = (d) => {
        setSelectedDate(d);
        const ds = format(d, 'yyyy-MM-dd');
        const info = periodDaysMap[ds];

        if (info?.cycle) {
            setEditingCycle(info.cycle);
            setNotes(info.cycle.notes || '');
        } else {
            setEditingCycle(null);
            setNotes('');
        }
        setFlowType('LIGHT');
        setShowModal(true);
    };

    const handleAdd = async () => {
        if (!selectedDate) return;
        setLoading(true);
        try {
            await addCycle({
                start_date: format(selectedDate, 'yyyy-MM-dd'),
                notes: notes || `Flux: ${flowType}`
            });
            notify('Règles ajoutées !', 'success');
            setShowModal(false);
            await refreshData();
        } catch (err) {
            notify(' Erreur', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async () => {
        if (!editingCycle) return;
        setLoading(true);
        try {
            await updateCycle(editingCycle.id, { notes: notes || `Flux: ${flowType}` });
            notify('ègles modifiées !', 'success');
            setShowModal(false);
            await refreshData();
        } catch (err) {
            notify(' Erreur', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!editingCycle) return;
        if (!window.confirm('Supprimer ce cycle ?')) return;
        setLoading(true);
        try {
            await deleteCycle(editingCycle.id);
            notify(' Cycle supprimé', 'success');
            setShowModal(false);
            await refreshData();
        } catch (err) {
            notify(' Erreur', 'error');
        } finally {
            setLoading(false);
        }
    };

    // ==========================================
    // STYLE D'UN JOUR (affichage uniquement)
    // ==========================================
    const getDayStyle = (d) => {
        const ds = format(d, 'yyyy-MM-dd');
        const inMonth = isSameMonth(d, currentMonth);

        if (periodDaysMap[ds]) return { bg: '#E85D5D', color: 'white', weight: 700 };
        if (predictedPeriodDays[ds]) return { bg: '#FFB8B8', color: '#8B0000', weight: 700 };
        if (fertileDaysMap[ds]?.type === 'ovulation') return { bg: '#FF8C42', color: 'white', weight: 700 };
        if (fertileDaysMap[ds]?.type === 'fertile') return { bg: '#C5E8F7', color: '#2B6B8A', weight: 500 };
        if (isToday(d)) return { bg: '#FDF0F7', color: '#D4A5C8', weight: 700 };

        return {
            bg: 'transparent',
            color: inMonth ? '#4A3F47' : '#D0C8CC',
            weight: 400
        };
    };

    // ==========================================
    // CONSTRUCTION DU CALENDRIER
    // ==========================================
    const buildWeeks = () => {
        const mStart = startOfMonth(currentMonth);
        const mEnd = endOfMonth(currentMonth);
        const sDate = startOfWeek(mStart, { weekStartsOn: 1 });
        const eDate = endOfWeek(mEnd, { weekStartsOn: 1 });
        const weeks = [];
        let d = sDate;
        while (d <= eDate) {
            const week = [];
            for (let i = 0; i < 7; i++) { week.push(d); d = addDays(d, 1); }
            weeks.push(week);
        }
        return weeks;
    };

    const weeks = buildWeeks();
    const cycleDay = currentCycle?.start_date
        ? differenceInDays(new Date(), new Date(currentCycle.start_date)) + 1
        : null;
    const phaseInfo = getPhaseInfo(cycleDay);

    // ==========================================
    // RENDU
    // ==========================================
    return (
        <div style={styles.container(viewMode)}>

            {/* CERCLE DU CYCLE */}
            <CycleCircle cycleDay={cycleDay} phaseInfo={phaseInfo} />

            {/* INFO PRÉDICTIONS */}
            {predictions?.predicted_period_start && (
                <PredictionsBar predictions={predictions} />
            )}

            {/* NAVIGATION */}
            <NavigationBar
                viewMode={viewMode}
                currentMonth={currentMonth}
                currentYear={currentYear}
                onPrevMonth={() => setCurrentMonth(subMonths(currentMonth, 1))}
                onNextMonth={() => setCurrentMonth(addMonths(currentMonth, 1))}
                onPrevYear={() => setCurrentYear(currentYear - 1)}
                onNextYear={() => setCurrentYear(currentYear + 1)}
                onToday={() => { setCurrentMonth(new Date()); setCurrentYear(new Date().getFullYear()); }}
                onToggleView={() => setViewMode(viewMode === 'month' ? 'year' : 'month')}
            />

            {/* CALENDRIER */}
            {viewMode === 'month' ? (
                <MonthView
                    weeks={weeks}
                    currentMonth={currentMonth}
                    weekDays={JOURS_FR}
                    getDayStyle={getDayStyle}
                    onDayClick={handleDayClick}
                />
            ) : (
                <YearView
                    currentYear={currentYear}
                    weekDays={JOURS_FR}
                    months={MOIS_FR}
                    getDayStyle={getDayStyle}
                    onMonthClick={(m) => { setCurrentMonth(m); setViewMode('month'); }}
                />
            )}

            {/* LÉGENDE */}
            <Legend />

            {/* BOUTON AJOUTER */}
            <AddButton onClick={() => {
                setSelectedDate(new Date());
                setEditingCycle(null);
                setFlowType('LIGHT');
                setNotes('');
                setShowModal(true);
            }} />

            {/* MODAL */}
            {showModal && selectedDate && (
                <Modal
                    selectedDate={selectedDate}
                    editingCycle={editingCycle}
                    flowType={flowType}
                    notes={notes}
                    loading={loading}
                    onFlowChange={setFlowType}
                    onNotesChange={setNotes}
                    onAdd={handleAdd}
                    onUpdate={handleUpdate}
                    onDelete={handleDelete}
                    onClose={() => setShowModal(false)}
                />
            )}
        </div>
    );
};

// ==========================================
// SOUS-COMPOSANTS (AFFICHAGE UNIQUEMENT)
// ==========================================

const CycleCircle = ({ cycleDay, phaseInfo }) => (
    <div style={styles.cycleCircle.container}>
        <div style={styles.cycleCircle.circle}>
            <svg style={styles.cycleCircle.svg}>
                <circle cx="55" cy="55" r="49" fill="none" stroke="#F0E8ED" strokeWidth="4" />
                {cycleDay && (
                    <circle cx="55" cy="55" r="49" fill="none" stroke={phaseInfo.color} strokeWidth="4"
                        strokeDasharray={`${(cycleDay / 28) * 308} 308`} strokeLinecap="round" />
                )}
            </svg>
            <span style={{ ...styles.cycleCircle.day, color: phaseInfo.color }}>{cycleDay || '?'}</span>
            <span style={styles.cycleCircle.name}>{phaseInfo.name}</span>
            <span style={styles.cycleCircle.emoji}>{phaseInfo.emoji}</span>
        </div>
    </div>
);

const PredictionsBar = ({ predictions }) => (
    <div style={styles.predictionsBar}>
        <p style={styles.predictionsBar.period}>
            Prochaines règles : {format(new Date(predictions.predicted_period_start), 'd MMMM', { locale: fr })}
        </p>
        {predictions.predicted_ovulation_date && (
            <p style={styles.predictionsBar.ovulation}>
                Ovulation : {format(new Date(predictions.predicted_ovulation_date), 'd MMMM', { locale: fr })}
            </p>
        )}
        <p style={styles.predictionsBar.confidence}>
            Confiance : {Math.round((predictions.confidence_score || 0) * 100)}%
        </p>
    </div>
);

const NavigationBar = ({ viewMode, currentMonth, currentYear, onPrevMonth, onNextMonth, onPrevYear, onNextYear, onToday, onToggleView }) => (
    <div style={styles.nav.container}>
        <div style={styles.nav.monthNav}>
            {viewMode === 'month' ? (
                <>
                    <NavBtn onClick={onPrevMonth}><FiChevronLeft size={18} /></NavBtn>
                    <h2 style={styles.nav.title}>
                        {MOIS_FR[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                    </h2>
                    <NavBtn onClick={onNextMonth}><FiChevronRight size={18} /></NavBtn>
                </>
            ) : (
                <>
                    <NavBtn onClick={onPrevYear}><FiChevronLeft size={18} /></NavBtn>
                    <h2 style={styles.nav.title}>{currentYear}</h2>
                    <NavBtn onClick={onNextYear}><FiChevronRight size={18} /></NavBtn>
                </>
            )}
        </div>
        <div style={styles.nav.actions}>
            <TodayBtn onClick={onToday}>Aujourd'hui</TodayBtn>
            <ViewToggleBtn onClick={onToggleView}>
                {viewMode === 'month' ? <><FiGrid size={16} /><span>Année</span></> : <><FiCalendar size={16} /><span>Mois</span></>}
            </ViewToggleBtn>
        </div>
    </div>
);

const MonthView = ({ weeks, currentMonth, weekDays, getDayStyle, onDayClick }) => (
    <div style={styles.monthView.container}>
        <div style={styles.monthView.header}>
            {weekDays.map((d, i) => (
                <div key={i} style={{ ...styles.monthView.headerDay, color: i >= 5 ? '#D4A5C8' : '#B0A5AB' }}>{d}</div>
            ))}
        </div>
        {weeks.map((week, wi) => (
            <div key={wi} style={styles.monthView.week}>
                {week.map((d, di) => {
                    const style = getDayStyle(d);
                    const inMonth = isSameMonth(d, currentMonth);
                    return (
                        <button key={`${wi}-${di}`} onClick={() => onDayClick(d)}
                            style={{
                                ...styles.monthView.day,
                                background: style.bg,
                                color: style.color,
                                fontWeight: style.weight,
                                opacity: inMonth ? 1 : 0.3
                            }}>
                            {format(d, 'd')}
                        </button>
                    );
                })}
            </div>
        ))}
    </div>
);

const YearView = ({ currentYear, weekDays, months, getDayStyle, onMonthClick }) => {
    const renderMiniMonth = (monthIndex) => {
        const mDate = new Date(currentYear, monthIndex, 1);
        const ms = startOfMonth(mDate), me = endOfMonth(mDate);
        const sd = startOfWeek(ms, { weekStartsOn: 1 }), ed = endOfWeek(me, { weekStartsOn: 1 });
        const wks = []; let dy = sd;
        while (dy <= ed) { const wk = []; for (let i = 0; i < 7; i++) { wk.push(dy); dy = addDays(dy, 1); } wks.push(wk); }

        let events = 0;
        wks.forEach(w => w.forEach(d => {
            const style = getDayStyle(d);
            if (style.bg !== 'transparent' && isSameMonth(d, mDate)) events++;
        }));

        return (
            <div key={monthIndex} onClick={() => onMonthClick(mDate)} style={styles.yearView.monthCard}>
                <div style={styles.yearView.monthHeader}>
                    <h4 style={styles.yearView.monthTitle}>{months[monthIndex]}</h4>
                    {events > 0 && <span style={styles.yearView.badge}>{events}</span>}
                </div>
                <div style={styles.yearView.weekDays}>
                    {weekDays.map((d, i) => <div key={i} style={styles.yearView.weekDay}>{d}</div>)}
                </div>
                {wks.slice(0, 5).map((wk, wi) => (
                    <div key={wi} style={styles.yearView.week}>
                        {wk.map((d, di) => {
                            const style = getDayStyle(d);
                            const im = isSameMonth(d, mDate);
                            return (
                                <div key={`${wi}-${di}`} style={{
                                    ...styles.yearView.day,
                                    background: im ? style.bg : 'transparent',
                                    color: im ? style.color : '#E8E0E8',
                                    fontWeight: style.weight,
                                    opacity: im ? 1 : 0.2
                                }}>{format(d, 'd')}</div>
                            );
                        })}
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div style={styles.yearView.container}>
            {Array.from({ length: 12 }, (_, i) => renderMiniMonth(i))}
        </div>
    );
};

const Legend = () => (
    <div style={styles.legend}>
        <LegendDot color="#E85D5D" label="Règles" />
        <LegendDot color="#FFB8B8" label="Prévues" />
        <LegendDot color="#FF8C42" label="Ovulation" />
        <LegendDot color="#C5E8F7" label="Fertile" />
    </div>
);

const LegendDot = ({ color, label }) => (
    <div style={styles.legendDot}>
        <div style={{ ...styles.legendDot.dot, background: color }}></div>
        <span>{label}</span>
    </div>
);

const AddButton = ({ onClick }) => (
    <div style={styles.addButton.container}>
        <button onClick={onClick} style={styles.addButton.btn}>
            <FiPlus size={18} /> Ajouter mes règles
        </button>
    </div>
);

const Modal = ({ selectedDate, editingCycle, flowType, notes, loading, onFlowChange, onNotesChange, onAdd, onUpdate, onDelete, onClose }) => (
    <div onClick={onClose} style={styles.modal.overlay}>
        <div onClick={e => e.stopPropagation()} style={styles.modal.content}>
            <div style={styles.modal.handle}></div>

            <h3 style={styles.modal.title}>
                {format(selectedDate, 'EEEE d MMMM yyyy', { locale: fr })}
            </h3>
            <p style={styles.modal.subtitle}>
                {editingCycle ? 'Modifier ou supprimer les règles' : 'Ajouter de nouvelles règles'}
            </p>

            <p style={styles.modal.label}>Intensité du flux</p>
            <div style={styles.modal.flowSelector}>
                {[
                    { v: 'LIGHT', l: 'Léger', e: '🩷', c: '#FFD4D4' },
                    { v: 'MEDIUM', l: 'Moyen', e: '❤️', c: '#FF8B8B' },
                    { v: 'HEAVY', l: 'Abondant', e: '🩸', c: '#E85D5D' }
                ].map(f => (
                    <FlowBtn key={f.v} active={flowType === f.v} color={f.c} onClick={() => onFlowChange(f.v)}>
                        <span style={{ fontSize: '1.5rem', display: 'block' }}>{f.e}</span>
                        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#4A3F47', marginTop: 4 }}>{f.l}</span>
                    </FlowBtn>
                ))}
            </div>

            <textarea
                placeholder="Notes (optionnel)..."
                value={notes}
                onChange={e => onNotesChange(e.target.value)}
                style={styles.modal.textarea}
            />

            {editingCycle ? (
                <div style={styles.modal.actions}>
                    <button onClick={onUpdate} disabled={loading} style={styles.modal.updateBtn}>
                        <FiSave size={18} /> Modifier
                    </button>
                    <button onClick={onDelete} disabled={loading} style={styles.modal.deleteBtn}>
                        <FiTrash2 size={18} />
                    </button>
                </div>
            ) : (
                <button onClick={onAdd} disabled={loading} style={styles.modal.addBtn}>
                    <FiPlus size={18} /> {loading ? 'Enregistrement...' : 'Ajouter les règles'}
                </button>
            )}
        </div>
    </div>
);

const FlowBtn = ({ active, color, onClick, children }) => (
    <button onClick={onClick} style={{
        flex: 1, padding: '14px 8px', borderRadius: 16,
        border: active ? `2px solid ${color}` : '2px solid #F0E8ED',
        background: active ? color + '20' : 'white',
        cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s'
    }}>
        {children}
    </button>
);

const NavBtn = ({ onClick, children }) => (
    <button onClick={onClick} style={styles.navBtn}>{children}</button>
);

const TodayBtn = ({ onClick, children }) => (
    <button onClick={onClick} style={styles.todayBtn}>{children}</button>
);

const ViewToggleBtn = ({ onClick, children }) => (
    <button onClick={onClick} style={styles.viewToggleBtn}>{children}</button>
);

// ==========================================
// HELPER
// ==========================================
function getPhaseInfo(day) {
    if (!day) return { name: 'Inconnue', emoji: '❓', color: '#B0A5AB' };
    if (day <= 5) return { name: 'Règles', emoji: '🔴', color: '#FF8B8B' };
    if (day <= 13) return { name: 'Folliculaire', emoji: '🔵', color: '#A8D8EA' };
    if (day <= 15) return { name: 'Ovulation', emoji: '🟠', color: '#FFB88C' };
    return { name: 'Lutéale', emoji: '🟣', color: '#D4A5C8' };
}

// ==========================================
// STYLES (CSS-in-JS)
// ==========================================
const styles = {
    container: (viewMode) => ({
        maxWidth: viewMode === 'year' ? 1100 : 500,
        margin: '0 auto',
        padding: '0 12px',
        fontFamily: "'Segoe UI', system-ui, sans-serif"
    }),

    cycleCircle: {
        container: { display: 'flex', justifyContent: 'center', marginBottom: 16, marginTop: 8 },
        circle: {
            width: 110, height: 110, borderRadius: '50%', background: 'white',
            boxShadow: '0 4px 20px rgba(180,140,160,0.15)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            position: 'relative', border: '3px solid #F0E8ED'
        },
        svg: { position: 'absolute', width: 110, height: 110, transform: 'rotate(-90deg)' },
        day: { fontSize: '1.8rem', fontWeight: 700, lineHeight: 1 },
        name: { fontSize: '0.6rem', color: '#8B7E84', marginTop: 2 },
        emoji: { fontSize: '1rem' }
    },

    predictionsBar: {
        textAlign: 'center', marginBottom: 16,
        background: 'linear-gradient(135deg, #FFF5F5, #FFF0F0)',
        borderRadius: 16, padding: '12px 20px',
        period: { margin: 0, fontSize: '0.85rem', color: '#E85D5D', fontWeight: 600 },
        ovulation: { margin: '4px 0 0', fontSize: '0.8rem', color: '#FF8C42' },
        confidence: { margin: '4px 0 0', fontSize: '0.7rem', color: '#B0A5AB' }
    },

    nav: {
        container: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, padding: '0 4px', flexWrap: 'wrap', gap: 8 },
        monthNav: { display: 'flex', alignItems: 'center', gap: 8 },
        title: { fontSize: '1.05rem', fontWeight: 600, color: '#4A3F47', margin: 0, minWidth: 150, textAlign: 'center' },
        actions: { display: 'flex', gap: 6 }
    },

    navBtn: { width: 36, height: 36, borderRadius: '50%', border: 'none', background: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8B7E84', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
    todayBtn: { padding: '8px 16px', borderRadius: 20, border: 'none', background: '#D4A5C8', color: 'white', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem' },
    viewToggleBtn: { display: 'flex', alignItems: 'center', gap: 4, padding: '8px 14px', borderRadius: 20, border: '2px solid #E8D5E0', background: 'white', cursor: 'pointer', color: '#8B7E84', fontSize: '0.75rem' },

    monthView: {
        container: { background: 'white', borderRadius: 20, padding: '16px 12px', boxShadow: '0 2px 12px rgba(180,140,160,0.08)' },
        header: { display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3, marginBottom: 10 },
        headerDay: { textAlign: 'center', fontSize: '0.75rem', fontWeight: 600, padding: '6px 0' },
        week: { display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3 },
        day: { aspectRatio: '1', border: 'none', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', transition: 'all 0.15s ease' }
    },

    yearView: {
        container: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 },
        monthCard: { background: 'white', borderRadius: 16, padding: 16, boxShadow: '0 2px 8px rgba(180,140,160,0.06)', cursor: 'pointer', border: '1px solid #F0E8ED', transition: 'all 0.2s' },
        monthHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
        monthTitle: { margin: 0, color: '#4A3F47', fontSize: '0.9rem', fontWeight: 600 },
        badge: { background: '#FFE8E8', color: '#E85D5D', borderRadius: 10, padding: '2px 8px', fontSize: '0.65rem', fontWeight: 600 },
        weekDays: { display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 1, marginBottom: 4 },
        weekDay: { textAlign: 'center', fontSize: '0.5rem', color: '#B0A5AB' },
        week: { display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 1 },
        day: { aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', fontSize: '0.55rem' }
    },

    legend: { display: 'flex', justifyContent: 'center', gap: 14, marginTop: 14, fontSize: '0.65rem', color: '#8B7E84', flexWrap: 'wrap', background: 'white', borderRadius: 12, padding: '10px 16px', boxShadow: '0 1px 4px rgba(180,140,160,0.05)' },
    legendDot: { display: 'flex', alignItems: 'center', gap: 4 },

    addButton: {
        container: { textAlign: 'center', marginTop: 20, marginBottom: 30 },
        btn: { padding: '14px 36px', borderRadius: 30, background: 'linear-gradient(135deg, #D4A5C8, #B0889E)', color: 'white', border: 'none', fontWeight: 600, fontSize: '1rem', cursor: 'pointer', boxShadow: '0 4px 16px rgba(180,140,160,0.3)', display: 'inline-flex', alignItems: 'center', gap: 8 }
    },

    modal: {
        overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 1000 },
        content: { background: 'white', borderRadius: '24px 24px 0 0', padding: '28px 24px 40px', width: '100%', maxWidth: 480, animation: 'slideUp 0.3s ease' },
        handle: { width: 40, height: 4, borderRadius: 2, background: '#E8D5E0', margin: '0 auto 20px' },
        title: { textAlign: 'center', color: '#4A3F47', marginBottom: 4, fontSize: '1.1rem' },
        subtitle: { textAlign: 'center', color: '#8B7E84', marginBottom: 20, fontSize: '0.85rem' },
        label: { fontSize: '0.85rem', color: '#4A3F47', fontWeight: 500, marginBottom: 8 },
        flowSelector: { display: 'flex', gap: 8, marginBottom: 20 },
        textarea: { width: '100%', padding: 12, borderRadius: 12, border: '2px solid #E8D5E0', resize: 'vertical', minHeight: 60, fontSize: '0.9rem', outline: 'none', marginBottom: 20, fontFamily: 'inherit' },
        actions: { display: 'flex', gap: 8 },
        updateBtn: { flex: 1, padding: 14, borderRadius: 16, background: '#D4A5C8', color: 'white', border: 'none', fontWeight: 600, fontSize: '0.95rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 },
        deleteBtn: { padding: 14, borderRadius: 16, background: '#FFF5F5', color: '#E88B8B', border: '2px solid #FFB8B8', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
        addBtn: { width: '100%', padding: 14, borderRadius: 16, background: '#FF8B8B', color: 'white', border: 'none', fontWeight: 600, fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }
    }
};