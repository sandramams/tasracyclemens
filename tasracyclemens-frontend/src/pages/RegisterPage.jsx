import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useNotifications } from '../hooks/useNotifications';
import { FiMail, FiLock, FiUser, FiCalendar, FiEye, FiEyeOff } from 'react-icons/fi';

export const RegisterPage = () => {
    const [step, setStep] = useState(1); // Étape 1 : infos, Étape 2 : cycle
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        date_of_birth: '',
        avg_cycle_length: 28,
        avg_period_length: 5,
        last_period_start: ''
    });
    
    const { register } = useAuth();
    const { notify } = useNotifications();
    const navigate = useNavigate();

    const updateForm = (field) => (e) => {
        setForm({ ...form, [field]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (form.password.length < 8) {
            notify('⚠️ Le mot de passe doit contenir au moins 8 caractères', 'error');
            return;
        }
        setLoading(true);
        try {
            const data = {
                name: form.name,
                email: form.email,
                password: form.password,
                date_of_birth: form.date_of_birth || null
            };
            await register(data);
            notify('🎉 Bienvenue ! Votre compte a été créé avec succès 🌸', 'success');
            navigate('/dashboard');
        } catch (error) {
            const msg = error.response?.data?.message || 'Erreur lors de l\'inscription';
            notify('❌ ' + msg, 'error');
        } finally {
            setLoading(false);
        }
    };

    const canNext = step === 1 ? (form.name && form.email && form.password.length >= 8) : true;

    return (
        <div style={styles.container}>
            {/* Fond décoratif */}
            <div style={styles.bg1}></div>
            <div style={styles.bg2}></div>

            {/* Carte principale */}
            <div style={styles.card}>
                
                {/* === COLONNE GAUCHE - FORMULAIRE === */}
                <div style={styles.leftPanel}>
                    <div style={{ maxWidth: 400, width: '100%' }}>
                        
                        {/* Logo */}
                        <div style={styles.logoArea}>
                            <div style={styles.logoCircle}>
                                <span style={{ fontSize: '2rem' }}>🌸</span>
                            </div>
                            <h1 style={styles.title}>
                                {step === 1 ? 'Créer votre compte' : 'Parlez-nous de votre cycle'}
                            </h1>
                            <p style={styles.subtitle}>
                                {step === 1 
                                    ? 'Commencez votre voyage vers une meilleure santé menstruelle'
                                    : 'Ces informations nous aident à personnaliser votre expérience'}
                            </p>
                        </div>

                        {/* Indicateur d'étapes */}
                        <div style={styles.steps}>
                            <div style={{ ...styles.stepDot, background: step >= 1 ? '#D4A5C8' : '#E8D5E0' }}></div>
                            <div style={{ ...styles.stepLine, background: step >= 2 ? '#D4A5C8' : '#E8D5E0' }}></div>
                            <div style={{ ...styles.stepDot, background: step >= 2 ? '#D4A5C8' : '#E8D5E0' }}></div>
                        </div>

                        <form onSubmit={handleSubmit}>
                            {step === 1 ? (
                                <>
                                    {/* Nom */}
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>Nom complet</label>
                                        <div style={styles.inputWrapper}>
                                            <FiUser style={styles.inputIcon} />
                                            <input type="text" value={form.name} onChange={updateForm('name')}
                                                placeholder="Votre nom" style={styles.input} required />
                                        </div>
                                    </div>

                                    {/* Email */}
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>Email</label>
                                        <div style={styles.inputWrapper}>
                                            <FiMail style={styles.inputIcon} />
                                            <input type="email" value={form.email} onChange={updateForm('email')}
                                                placeholder="votre@email.com" style={styles.input} required />
                                        </div>
                                    </div>

                                    {/* Mot de passe */}
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>Mot de passe</label>
                                        <div style={styles.inputWrapper}>
                                            <FiLock style={styles.inputIcon} />
                                            <input type={showPassword ? 'text' : 'password'} value={form.password} onChange={updateForm('password')}
                                                placeholder="8 caractères minimum" style={styles.input} required />
                                            <button type="button" onClick={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                                                {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                                            </button>
                                        </div>
                                        {form.password && form.password.length < 8 && (
                                            <p style={{ color: '#E88B8B', fontSize: '0.75rem', marginTop: 4 }}>8 caractères minimum</p>
                                        )}
                                    </div>

                                    {/* Date de naissance */}
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>Date de naissance (optionnel)</label>
                                        <div style={styles.inputWrapper}>
                                            <FiCalendar style={styles.inputIcon} />
                                            <input type="date" value={form.date_of_birth} onChange={updateForm('date_of_birth')}
                                                style={styles.input} />
                                        </div>
                                    </div>

                                    <button type="button" onClick={() => setStep(2)} disabled={!canNext}
                                        style={styles.nextBtn(canNext)}>
                                        Continuer →
                                    </button>
                                </>
                            ) : (
                                <>
                                    {/* Durée du cycle */}
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>Durée moyenne de votre cycle</label>
                                        <div style={styles.stepperRow}>
                                            <button type="button" onClick={() => setForm({...form, avg_cycle_length: Math.max(15, form.avg_cycle_length - 1)})}
                                                style={styles.stepperBtn}>−</button>
                                            <span style={styles.stepperValue}>{form.avg_cycle_length}</span>
                                            <button type="button" onClick={() => setForm({...form, avg_cycle_length: Math.min(45, form.avg_cycle_length + 1)})}
                                                style={styles.stepperBtn}>+</button>
                                            <span style={styles.stepperUnit}>jours</span>
                                        </div>
                                    </div>

                                    {/* Durée des règles */}
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>Durée moyenne de vos règles</label>
                                        <div style={styles.stepperRow}>
                                            <button type="button" onClick={() => setForm({...form, avg_period_length: Math.max(1, form.avg_period_length - 1)})}
                                                style={styles.stepperBtn}>−</button>
                                            <span style={styles.stepperValue}>{form.avg_period_length}</span>
                                            <button type="button" onClick={() => setForm({...form, avg_period_length: Math.min(10, form.avg_period_length + 1)})}
                                                style={styles.stepperBtn}>+</button>
                                            <span style={styles.stepperUnit}>jours</span>
                                        </div>
                                    </div>

                                    {/* Dernières règles */}
                                    <div style={styles.inputGroup}>
                                        <label style={styles.label}>Date de vos dernières règles (optionnel)</label>
                                        <div style={styles.inputWrapper}>
                                            <FiCalendar style={styles.inputIcon} />
                                            <input type="date" value={form.last_period_start} onChange={updateForm('last_period_start')}
                                                style={styles.input} />
                                        </div>
                                    </div>

                                    {/* Résumé */}
                                    <div style={styles.summaryBox}>
                                        <span>📅</span>
                                        <p>Cycle de {form.avg_cycle_length} jours • Règles de {form.avg_period_length} jours • Ovulation vers J{form.avg_cycle_length - 14}</p>
                                    </div>

                                    <div style={{ display: 'flex', gap: 8 }}>
                                        <button type="button" onClick={() => setStep(1)}
                                            style={styles.backBtn}>
                                            ← Retour
                                        </button>
                                        <button type="submit" disabled={loading}
                                            style={styles.submitBtn}>
                                            {loading ? 'Création...' : '🎉 Créer mon compte'}
                                        </button>
                                    </div>
                                </>
                            )}
                        </form>

                        {/* Lien connexion */}
                        <p style={styles.footerText}>
                            Déjà un compte ?{' '}
                            <Link to="/login" style={styles.footerLink}>Se connecter</Link>
                        </p>
                    </div>
                </div>

                {/* === COLONNE DROITE - DESCRIPTION === */}
                <div style={styles.rightPanel}>
                    <div style={styles.rightContent}>
                        <div style={styles.rightIconCircle}>
                            <span style={{ fontSize: '2.5rem' }}>🌺</span>
                        </div>
                        <h2 style={styles.rightTitle}>Pourquoi créer un compte ?</h2>
                        
                        <div style={styles.featuresList}>
                            {[
                                { icon: '📅', title: 'Suivi personnalisé', desc: 'Un calendrier adapté à votre cycle unique' },
                                { icon: '🔮', title: 'Prédictions intelligentes', desc: 'Anticipez vos règles et votre ovulation' },
                                { icon: '📝', title: 'Journal de symptômes', desc: 'Notez vos humeurs et symptômes quotidiens' },
                                { icon: '📊', title: 'Statistiques détaillées', desc: 'Visualisez l\'évolution de votre cycle' },
                                { icon: '🔔', title: 'Rappels utiles', desc: 'Soyez notifiée avant vos règles et ovulation' },
                                { icon: '🔒', title: 'Données sécurisées', desc: 'Vos informations sont privées et protégées' }
                            ].map((f, i) => (
                                <div key={i} style={styles.featureItem}>
                                    <span style={styles.featureIcon}>{f.icon}</span>
                                    <div>
                                        <p style={styles.featureTitle}>{f.title}</p>
                                        <p style={styles.featureDesc}>{f.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// ==========================================
// STYLES
// ==========================================
const styles = {
    container: {
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '20px', position: 'relative', overflow: 'hidden',
        fontFamily: "'Segoe UI', system-ui, sans-serif"
    },
    bg1: {
        position: 'absolute', top: -120, right: -120,
        width: 500, height: 500, borderRadius: '50%',
        background: 'linear-gradient(135deg, #FDF0F7, #F0E8F8)', opacity: 0.3, zIndex: 0
    },
    bg2: {
        position: 'absolute', bottom: -100, left: -100,
        width: 400, height: 400, borderRadius: '50%',
        background: 'linear-gradient(135deg, #E8F4F8, #FDF0F7)', opacity: 0.3, zIndex: 0
    },
    card: {
        position: 'relative', zIndex: 1, display: 'flex', width: '100%', maxWidth: 1000,
        minHeight: 650, borderRadius: 28, overflow: 'hidden',
        boxShadow: '0 20px 60px rgba(180,140,160,0.2)',
        background: 'white'
    },

    // Panneau gauche
    leftPanel: {
        flex: '1 1 55%', display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '40px', background: 'white'
    },
    logoArea: { textAlign: 'center', marginBottom: 24 },
    logoCircle: {
        width: 60, height: 60, borderRadius: 18,
        background: 'linear-gradient(135deg, #D4A5C8, #B0889E)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        margin: '0 auto 14px', boxShadow: '0 6px 20px rgba(180,140,160,0.3)'
    },
    title: { fontSize: '1.5rem', color: '#4A3F47', margin: '0 0 6px', fontWeight: 700 },
    subtitle: { color: '#8B7E84', margin: 0, fontSize: '0.9rem' },

    // Étapes
    steps: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0, marginBottom: 28 },
    stepDot: { width: 12, height: 12, borderRadius: '50%', transition: 'all 0.3s' },
    stepLine: { width: 60, height: 3, borderRadius: 2, transition: 'all 0.3s' },

    // Inputs
    inputGroup: { marginBottom: 18 },
    label: { display: 'block', marginBottom: 6, fontSize: '0.85rem', fontWeight: 600, color: '#4A3F47' },
    inputWrapper: { position: 'relative', display: 'flex', alignItems: 'center' },
    inputIcon: { position: 'absolute', left: 14, color: '#B0A5AB', fontSize: '1.1rem', zIndex: 1 },
    input: {
        width: '100%', padding: '14px 16px 14px 42px', borderRadius: 14,
        border: '2px solid #E8D5E0', fontSize: '0.95rem', color: '#4A3F47',
        outline: 'none', transition: 'all 0.2s', background: '#FDF9FB', fontFamily: 'inherit'
    },
    eyeBtn: { position: 'absolute', right: 12, background: 'none', border: 'none', color: '#B0A5AB', cursor: 'pointer', padding: 4 },

    // Stepper
    stepperRow: { display: 'flex', alignItems: 'center', gap: 10 },
    stepperBtn: { width: 36, height: 36, borderRadius: 10, border: '2px solid #E8D5E0', background: 'white', cursor: 'pointer', fontSize: '1.2rem', color: '#D4A5C8', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' },
    stepperValue: { fontSize: '1.3rem', fontWeight: 700, color: '#D4A5C8', minWidth: 35, textAlign: 'center' },
    stepperUnit: { color: '#8B7E84', fontSize: '0.9rem' },

    // Résumé
    summaryBox: {
        background: '#FDF6F9', borderRadius: 16, padding: 18,
        display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24,
        fontSize: '0.9rem', color: '#8B7E84'
    },

    // Boutons
    nextBtn: (can) => ({
        width: '100%', padding: 15, borderRadius: 14, border: 'none',
        background: can ? 'linear-gradient(135deg, #D4A5C8, #B0889E)' : '#E8D5E0',
        color: 'white', fontSize: '1.05rem', fontWeight: 600, cursor: can ? 'pointer' : 'not-allowed',
        boxShadow: can ? '0 6px 20px rgba(180,140,160,0.3)' : 'none',
        transition: 'all 0.2s', fontFamily: 'inherit'
    }),
    backBtn: {
        flex: 1, padding: 15, borderRadius: 14,
        border: '2px solid #E8D5E0', background: 'white',
        color: '#8B7E84', fontSize: '1rem', fontWeight: 600, cursor: 'pointer',
        fontFamily: 'inherit'
    },
    submitBtn: {
        flex: 2, padding: 15, borderRadius: 14, border: 'none',
        background: 'linear-gradient(135deg, #D4A5C8, #B0889E)',
        color: 'white', fontSize: '1rem', fontWeight: 600, cursor: 'pointer',
        boxShadow: '0 6px 20px rgba(180,140,160,0.3)', fontFamily: 'inherit'
    },

    // Footer
    footerText: { textAlign: 'center', color: '#8B7E84', fontSize: '0.9rem', marginTop: 24 },
    footerLink: { color: '#D4A5C8', fontWeight: 600, textDecoration: 'none' },

    // Panneau droit
    rightPanel: {
        flex: '1 1 45%',
        background: 'linear-gradient(160deg, #D4A5C8 0%, #B0889E 40%, #8B6B8E 100%)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative', overflow: 'hidden'
    },
    rightContent: { position: 'relative', zIndex: 1, padding: '40px 30px', textAlign: 'center', maxWidth: 380 },
    rightIconCircle: {
        width: 80, height: 80, borderRadius: 24,
        background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        margin: '0 auto 20px'
    },
    rightTitle: { color: 'white', fontSize: '1.4rem', fontWeight: 700, marginBottom: 28 },
    featuresList: { display: 'flex', flexDirection: 'column', gap: 12 },
    featureItem: {
        display: 'flex', alignItems: 'center', gap: 14,
        padding: '12px 16px', background: 'rgba(255,255,255,0.12)',
        backdropFilter: 'blur(10px)', borderRadius: 14,
        border: '1px solid rgba(255,255,255,0.18)', textAlign: 'left'
    },
    featureIcon: { fontSize: '1.5rem', flexShrink: 0 },
    featureTitle: { color: 'white', fontWeight: 600, margin: 0, fontSize: '0.9rem' },
    featureDesc: { color: 'rgba(255,255,255,0.7)', margin: '2px 0 0', fontSize: '0.8rem' }
};
