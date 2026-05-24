// ==========================================
// src/pages/DailyLogPage.jsx
// FRONTEND UNIQUEMENT - Aucune logique métier
// ==========================================

import { useState, useEffect } from 'react';
import { useDailyLog } from '../hooks/useDailyLog';
import { useCycle } from '../hooks/useCycle';
import { useNotifications } from '../hooks/useNotifications';
import { symptomAPI } from '../api/symptom.api';
import {
    FiChevronLeft, FiChevronRight, FiSave, FiDroplet, FiSmile,
    FiCalendar, FiActivity
} from 'react-icons/fi';
import {
    format, startOfMonth, endOfMonth, startOfWeek, endOfWeek,
    addDays, isSameDay, isSameMonth, addMonths, subMonths, isToday
} from 'date-fns';
import { fr } from 'date-fns/locale';

// ==========================================
// CONSTANTES
// ==========================================
const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const JOURS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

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
const LABELS_SOMMEIL = {
    'POOR': 'Mauvais', 'FAIR': 'Moyen', 'GOOD': 'Bon', 'EXCELLENT': 'Excellent'
};

// ==========================================
// COMPOSANT PRINCIPAL
// ==========================================
export const DailyLogPage = () => {

    // ===== ÉTAT LOCAL =====
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [currentLog, setCurrentLog] = useState(null);
    const [monthLogs, setMonthLogs] = useState([]);
    const [allSymptoms, setAllSymptoms] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // Formulaire
    const [form, setForm] = useState({
        period_flow: 'NONE',
        mood: null,
        weight: '',
        temperature: '',
        sleep_hours: '',
        sleep_quality: null,
        sexual_activity: null,
        pill_taken: false,
        notes: '',
        symptoms: []
    });

    // ===== HOOKS =====
    const { loadMonth, saveLog } = useDailyLog();
    const { currentCycle } = useCycle();
    const { notify } = useNotifications();

    // ===== CHARGEMENT DES DONNÉES =====
    useEffect(() => {
        symptomAPI.getAll().then(res => {
            setAllSymptoms(res.data.data?.flat || []);
        }).catch(() => { });
    }, []);

    useEffect(() => { loadMonthLogs(); }, [currentMonth]);
    useEffect(() => { loadSelectedDayLog(); }, [selectedDate]);

    const loadMonthLogs = async () => {
        try {
            const logs = await loadMonth(currentMonth.getFullYear(), currentMonth.getMonth() + 1);
            setMonthLogs(logs || []);
        } catch (err) {
            console.error('Erreur chargement mois:', err);
        }
    };

    const loadSelectedDayLog = async () => {
        setLoading(true);
        try {
            const dateStr = format(selectedDate, 'yyyy-MM-dd');
            const { dailyLogAPI } = await import('../api/dailyLog.api');
            const res = await dailyLogAPI.getByDate(dateStr);
            const log = res.data.data;

            if (log && log.log_date) {
                setCurrentLog(log);
                setForm({
                    period_flow: log.period_flow || 'NONE',
                    mood: log.mood || null,
                    weight: log.weight || '',
                    temperature: log.temperature || '',
                    sleep_hours: log.sleep_hours || '',
                    sleep_quality: log.sleep_quality || null,
                    sexual_activity: log.sexual_activity || null,
                    pill_taken: log.pill_taken || false,
                    notes: log.notes || '',
                    symptoms: log.symptoms || []
                });
            } else {
                setCurrentLog(null);
                setForm({
                    period_flow: 'NONE', mood: null, weight: '', temperature: '',
                    sleep_hours: '', sleep_quality: null, sexual_activity: null,
                    pill_taken: false, notes: '', symptoms: []
                });
            }
        } catch (err) {
            console.error('Erreur chargement journal:', err);
            setCurrentLog(null);
        } finally {
            setLoading(false);
        }
    };

    // ===== HANDLER SAUVEGARDE =====
    const handleSave = async () => {
        setSaving(true);
        try {
            await saveLog({
                ...form,
                log_date: format(selectedDate, 'yyyy-MM-dd'),
                symptoms: form.symptoms.map(s => ({
                    id: s.id || s.symptom_id,
                    intensity: s.intensity || 'MODERATE'
                }))
            });
            notify('✅ Journal enregistré !', 'success');
            await loadSelectedDayLog();
            await loadMonthLogs();
        } catch (err) {
            notify('❌ Erreur', 'error');
        } finally {
            setSaving(false);
        }
    };

    // ===== HANDLER SYMPTÔMES =====
    const toggleSymptom = (symptom) => {
        const exists = form.symptoms.find(s => (s.id || s.symptom_id) === symptom.id);
        if (exists) {
            setForm({ ...form, symptoms: form.symptoms.filter(s => (s.id || s.symptom_id) !== symptom.id) });
        } else {
            setForm({ ...form, symptoms: [...form.symptoms, { id: symptom.id, name: symptom.name, intensity: 'MODERATE' }] });
        }
    };

    // ===== JOURS SPÉCIAUX =====
    const loggedDays = monthLogs?.filter(l => l.log_date).map(l => l.log_date) || [];

    const periodDays = [];
    if (currentCycle?.start_date) {
        const start = new Date(currentCycle.start_date);
        const len = currentCycle.period_length || 5;
        for (let i = 0; i < len; i++) {
            periodDays.push(format(addDays(start, i), 'yyyy-MM-dd'));
        }
    }

    // ===== MINI CALENDRIER =====
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

    const weeks = [];
    let day = startDate;
    while (day <= endDate) {
        const week = [];
        for (let i = 0; i < 7; i++) { week.push(day); day = addDays(day, 1); }
        weeks.push(week);
    }

    // ==========================================
    // RENDU
    // ==========================================
    return (
        <div style={styles.container}>
            <EnTete />
            <div style={styles.layout}>
                <MiniCalendrier
                    currentMonth={currentMonth}
                    selectedDate={selectedDate}
                    weeks={weeks}
                    loggedDays={loggedDays}
                    periodDays={periodDays}
                    onPrevMonth={() => setCurrentMonth(subMonths(currentMonth, 1))}
                    onNextMonth={() => setCurrentMonth(addMonths(currentMonth, 1))}
                    onSelectDate={setSelectedDate}
                    totalLogged={loggedDays.length}
                />
                <FormulaireJournal
                    selectedDate={selectedDate}
                    currentLog={currentLog}
                    form={form}
                    allSymptoms={allSymptoms}
                    loading={loading}
                    saving={saving}
                    onFormChange={setForm}
                    onToggleSymptom={toggleSymptom}
                    onSave={handleSave}
                />
            </div>
        </div>
    );
};

// ==========================================
// SOUS-COMPOSANTS
// ==========================================

const EnTete = () => (
    <div style={styles.enTete}>
        <h1 style={styles.enTete.titre}>📝 Journal quotidien</h1>
        <p style={styles.enTete.sousTitre}>Notez vos symptômes chaque jour</p>
    </div>
);

const MiniCalendrier = ({ currentMonth, selectedDate, weeks, loggedDays, periodDays, onPrevMonth, onNextMonth, onSelectDate, totalLogged }) => (
    <div style={styles.miniCalendrier.container}>
        <div style={styles.miniCalendrier.card}>
            {/* Navigation */}
            <div style={styles.miniCalendrier.nav}>
                <NavBtn onClick={onPrevMonth}><FiChevronLeft size={18} /></NavBtn>
                <h3 style={styles.miniCalendrier.titreMois}>
                    {MOIS[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                </h3>
                <NavBtn onClick={onNextMonth}><FiChevronRight size={18} /></NavBtn>
            </div>

            {/* Jours de la semaine */}
            <div style={styles.miniCalendrier.semaine}>
                {JOURS.map((d, i) => (
                    <div key={i} style={{
                        ...styles.miniCalendrier.jourSemaine,
                        color: i >= 5 ? '#D4A5C8' : '#B0A5AB'
                    }}>{d}</div>
                ))}
            </div>

            {/* Jours */}
            {weeks.map((week, wi) => (
                <div key={wi} style={styles.miniCalendrier.semaine}>
                    {week.map((d, di) => {
                        const ds = format(d, 'yyyy-MM-dd');
                        const hasLog = loggedDays.includes(ds);
                        const isPeriod = periodDays.includes(ds);
                        const isSel = isSameDay(d, selectedDate);
                        const isTodayDate = isToday(d);
                        const inMonth = isSameMonth(d, currentMonth);

                        return (
                            <button key={`${wi}-${di}`} onClick={() => onSelectDate(d)}
                                style={{
                                    ...styles.miniCalendrier.jour,
                                    border: isSel ? '2px solid #D4A5C8' : '2px solid transparent',
                                    background: isSel ? '#FDF0F7' : isPeriod ? '#FFE8E8' : isTodayDate ? '#FFF5F9' : 'transparent',
                                    color: isPeriod ? '#E85D5D' : isTodayDate ? '#D4A5C8' : inMonth ? '#4A3F47' : '#D0C8CC',
                                    fontWeight: isTodayDate || isSel ? 700 : 400,
                                    opacity: inMonth ? 1 : 0.3
                                }}>
                                {format(d, 'd')}
                                {hasLog && (
                                    <div style={{
                                        width: 5, height: 5, borderRadius: '50%',
                                        background: isPeriod ? 'white' : '#D4A5C8',
                                        position: 'absolute', bottom: 3
                                    }}></div>
                                )}
                            </button>
                        );
                    })}
                </div>
            ))}

            {/* Légende */}
            <div style={styles.miniCalendrier.legende}>
                <span>🟣 Sélectionné</span>
                <span>🔴 Règles</span>
                <span>• Avec journal</span>
            </div>

            {/* Compteur */}
            <div style={styles.miniCalendrier.compteur}>
                <p>{totalLogged} jours avec journal ce mois-ci</p>
            </div>
        </div>
    </div>
);

const FormulaireJournal = ({ selectedDate, currentLog, form, allSymptoms, loading, saving, onFormChange, onToggleSymptom, onSave }) => (
    <div style={styles.formulaire.container}>
        <div style={styles.formulaire.card}>
            {/* Date */}
            <div style={styles.formulaire.dateHeader}>
                <div style={styles.formulaire.dateInfo}>
                    <div style={styles.formulaire.dateIcon}>
                        <FiCalendar style={{ color: '#7BB5CC', fontSize: '1.3rem' }} />
                    </div>
                    <div>
                        <h3 style={styles.formulaire.dateTexte}>
                            {format(selectedDate, 'EEEE d MMMM yyyy', { locale: fr })}
                        </h3>
                        <p style={styles.formulaire.dateLabel}>
                            {isToday(selectedDate) ? 'Aujourd\'hui' : 'Journal enregistré'}
                        </p>
                    </div>
                </div>
                {currentLog?.log_date && (
                    <span style={styles.formulaire.badgeEnregistre}>✅ Enregistré</span>
                )}
            </div>

            {loading ? (
                <p style={styles.formulaire.chargement}>⏳ Chargement...</p>
            ) : (
                <>
                    {/* Flux */}
                    <Section titre="Flux menstruel" icone={<FiDroplet style={{ color: '#FF8B8B' }} />}>
                        <div style={styles.chips}>
                            {Object.entries(LABELS_FLUX).map(([v, l]) => (
                                <Chip key={v} actif={form.period_flow === v} onClick={() => onFormChange({ ...form, period_flow: v })}>
                                    {EMOJIS_FLUX[v]} {l}
                                </Chip>
                            ))}
                        </div>
                    </Section>

                    {/* Humeur */}
                    <Section titre="Humeur" icone={<FiSmile style={{ color: '#B0889E' }} />}>
                        <div style={styles.chips}>
                            {Object.entries(EMOJIS_HUMEUR).map(([v, e]) => (
                                <Chip key={v} actif={form.mood === v} onClick={() => onFormChange({ ...form, mood: form.mood === v ? null : v })}>
                                    {e} {LABELS_HUMEUR[v]}
                                </Chip>
                            ))}
                        </div>
                    </Section>

                    {/* Symptômes */}
                    <Section titre="Symptômes" icone={<FiActivity style={{ color: '#FF8C42' }} />}>
                        <div style={styles.chips}>
                            {allSymptoms.slice(0, 20).map(s => {
                                const isSelected = form.symptoms.find(fs => (fs.id || fs.symptom_id) === s.id);
                                return (
                                    <Chip key={s.id} actif={!!isSelected} onClick={() => onToggleSymptom(s)}>
                                        {s.name}
                                    </Chip>
                                );
                            })}
                        </div>
                    </Section>

                    {/* Mesures */}
                    <div style={styles.formulaire.mesures}>
                        <InputField icone="⚖️" label="Poids (kg)" type="number" value={form.weight}
                            onChange={e => onFormChange({ ...form, weight: e.target.value })} step="0.1" />
                        <InputField icone="🌡️" label="Température (°C)" type="number" value={form.temperature}
                            onChange={e => onFormChange({ ...form, temperature: e.target.value })} step="0.1" />
                        <InputField icone="😴" label="Heures sommeil" type="number" value={form.sleep_hours}
                            onChange={e => onFormChange({ ...form, sleep_hours: e.target.value })} step="0.5" />
                        <div>
                            <label style={styles.label}>Qualité sommeil</label>
                            <select value={form.sleep_quality || ''}
                                onChange={e => onFormChange({ ...form, sleep_quality: e.target.value || null })}
                                style={styles.select}>
                                <option value="">--</option>
                                {Object.entries(LABELS_SOMMEIL).map(([v, l]) => (
                                    <option key={v} value={v}>{l}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Notes */}
                    <div style={{ marginTop: 16 }}>
                        <label style={styles.label}>Notes</label>
                        <textarea value={form.notes} onChange={e => onFormChange({ ...form, notes: e.target.value })}
                            placeholder="Écrivez vos notes ici..."
                            style={styles.formulaire.textarea} />
                    </div>

                    {/* Bouton Sauvegarder */}
                    <div style={{ marginTop: 24 }}>
                        <button onClick={onSave} disabled={saving} style={styles.formulaire.btnSave}>
                            <FiSave size={18} />
                            {saving ? 'Enregistrement...' : 'Enregistrer le journal'}
                        </button>
                    </div>
                </>
            )}
        </div>
    </div>
);

// ==========================================
// COMPOSANTS ATOMIQUES
// ==========================================

const Section = ({ titre, icone, children }) => (
    <div style={{ marginBottom: 20 }}>
        <div style={styles.sectionHeader}>
            {icone}
            <h4 style={styles.sectionTitre}>{titre}</h4>
        </div>
        {children}
    </div>
);

const Chip = ({ actif, onClick, children }) => (
    <button onClick={onClick} style={{
        ...styles.chip,
        border: actif ? '2px solid #D4A5C8' : '2px solid #E8D5E0',
        background: actif ? '#FDF0F7' : 'white',
        fontWeight: actif ? 600 : 400
    }}>
        {children}
    </button>
);

const InputField = ({ icone, label, type, value, onChange, step }) => (
    <div>
        <label style={styles.label}>{icone} {label}</label>
        <input type={type} value={value} onChange={onChange} step={step} style={styles.input} />
    </div>
);

const NavBtn = ({ onClick, children }) => (
    <button onClick={onClick} style={styles.navBtn}>{children}</button>
);

// ==========================================
// STYLES
// ==========================================
const styles = {
    container: {
        maxWidth: 1100, margin: '0 auto', padding: '0 16px',
        fontFamily: "'Segoe UI', system-ui, sans-serif"
    },
    enTete: {
        marginBottom: 24,
        titre: { fontSize: '1.8rem', color: '#4A3F47', margin: 0 },
        sousTitre: { color: '#8B7E84', marginTop: 4 }
    },
    layout: {
        display: 'flex', gap: 24, flexWrap: 'wrap'
    },

    // Mini calendrier
    miniCalendrier: {
        container: { flex: '0 0 320px', minWidth: 280 },
        card: {
            background: 'white', borderRadius: 20, padding: 20,
            boxShadow: '0 2px 12px rgba(180,140,160,0.08)',
            border: '1px solid #F0E8ED', position: 'sticky', top: 80
        },
        nav: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
        titreMois: { fontSize: '1rem', fontWeight: 600, color: '#4A3F47', margin: 0 },
        semaine: { display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2, marginBottom: 4 },
        jourSemaine: { textAlign: 'center', fontSize: '0.7rem', fontWeight: 600, padding: '4px 0' },
        jour: {
            aspectRatio: '1', borderRadius: '50%', cursor: 'pointer',
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', fontSize: '0.8rem',
            transition: 'all 0.15s ease', position: 'relative'
        },
        legende: { display: 'flex', justifyContent: 'center', gap: 12, marginTop: 12, fontSize: '0.65rem', color: '#8B7E84' },
        compteur: { marginTop: 16, padding: 12, background: '#FDF6F9', borderRadius: 12, textAlign: 'center' }
    },

    // Formulaire
    formulaire: {
        container: { flex: 1, minWidth: 350 },
        card: {
            background: 'white', borderRadius: 20, padding: 28,
            boxShadow: '0 2px 12px rgba(180,140,160,0.08)', border: '1px solid #F0E8ED'
        },
        dateHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
        dateInfo: { display: 'flex', alignItems: 'center', gap: 12 },
        dateIcon: { width: 44, height: 44, borderRadius: 14, background: '#E8F0F8', display: 'flex', alignItems: 'center', justifyContent: 'center' },
        dateTexte: { fontSize: '1.1rem', color: '#4A3F47', margin: 0 },
        dateLabel: { color: '#B0A5AB', fontSize: '0.8rem', margin: 0 },
        badgeEnregistre: { padding: '6px 14px', borderRadius: 20, background: '#E8F8EC', color: '#7BC88F', fontSize: '0.8rem', fontWeight: 600 },
        chargement: { textAlign: 'center', color: '#B0A5AB', padding: 40 },
        mesures: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
        textarea: {
            width: '100%', padding: 14, borderRadius: 14,
            border: '2px solid #E8D5E0', resize: 'vertical',
            minHeight: 100, fontSize: '0.95rem', outline: 'none',
            fontFamily: 'inherit', color: '#4A3F47'
        },
        btnSave: {
            width: '100%', padding: 16, borderRadius: 16,
            background: 'linear-gradient(135deg, #D4A5C8, #B0889E)',
            color: 'white', border: 'none', fontWeight: 600,
            fontSize: '1.05rem', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            boxShadow: '0 4px 16px rgba(180,140,160,0.3)', transition: 'all 0.2s'
        }
    },

    // Atomes
    sectionHeader: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 },
    sectionTitre: { fontSize: '0.95rem', color: '#4A3F47', margin: 0, fontWeight: 600 },
    chips: { display: 'flex', gap: 6, flexWrap: 'wrap' },
    chip: {
        padding: '7px 14px', borderRadius: 20, cursor: 'pointer',
        fontSize: '0.8rem', color: '#4A3F47', transition: 'all 0.2s'
    },
    label: { display: 'block', marginBottom: 6, fontSize: '0.85rem', fontWeight: 500, color: '#8B7E84' },
    input: {
        width: '100%', padding: '12px 14px', borderRadius: 12,
        border: '2px solid #E8D5E0', fontSize: '0.95rem',
        outline: 'none', color: '#4A3F47', fontFamily: 'inherit'
    },
    select: {
        width: '100%', padding: '12px 14px', borderRadius: 12,
        border: '2px solid #E8D5E0', fontSize: '0.95rem',
        outline: 'none', color: '#4A3F47', fontFamily: 'inherit', background: 'white'
    },
    navBtn: {
        width: 34, height: 34, borderRadius: '50%', border: 'none',
        background: '#F5F0F3', cursor: 'pointer', display: 'flex',
        alignItems: 'center', justifyContent: 'center', color: '#8B7E84'
    }
};