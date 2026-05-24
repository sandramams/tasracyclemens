// ==========================================
// src/pages/SettingsPage.jsx
// FRONTEND UNIQUEMENT - Aucune logique métier
// Langue : Français
// ==========================================

import { useState, useContext } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNotifications } from '../hooks/useNotifications';
import { ThemeContext } from '../contexts/ThemeContext';
import api from '../api/axios';
import {
    FiBell, FiMoon, FiSun, FiLock, FiTrash2,
    FiSave, FiDroplet, FiShield, FiCheck
} from 'react-icons/fi';

// ==========================================
// CONSTANTES
// ==========================================
const TITRES = {
    notifications: 'Notifications',
    appearance: 'Apparence',
    cycle: 'Cycle',
    security: 'Sécurité',
    danger: 'Zone danger'
};

const DESCRIPTIONS = {
    push: 'Recevoir des notifications sur votre téléphone',
    theme: 'Thème de l\'application',
    light: 'Lumineux et doux',
    dark: 'Reposant pour les yeux',
    language: 'Langue',
    cycleLength: 'Nombre de jours entre deux cycles',
    periodLength: 'Nombre de jours de saignement',
    deleteWarning: 'Cette action est irréversible. Toutes vos données seront définitivement supprimées.'
};

// ==========================================
// COMPOSANT PRINCIPAL
// ==========================================
export const SettingsPage = () => {
    const { user, updateUser, logout } = useAuth();
    const { notify } = useNotifications();
    const { theme, setTheme } = useContext(ThemeContext);

    // États locaux
    const [settings, setSettings] = useState({
        notification_enabled: user?.notification_enabled !== false,
        avg_cycle_length: user?.avg_cycle_length || 28,
        avg_period_length: user?.avg_period_length || 5
    });

    const [notificationDetails, setNotificationDetails] = useState({
        period_prediction: true,
        ovulation_alert: true,
        fertile_window: true,
        pill_reminder: false,
        daily_tip: true,
        weekly_report: false
    });

    const [language, setLanguage] = useState(user?.language || 'fr');
    const [activeTab, setActiveTab] = useState('notifications');
    const [loading, setLoading] = useState(false);

    // Mot de passe
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [passwordForm, setPasswordForm] = useState({
        newPassword: '',
        confirmPassword: ''
    });

    // ===== HANDLERS =====

    const handleSaveSettings = async () => {
        setLoading(true);
        try {
            const res = await api.put('/auth/profile', {
                notification_enabled: settings.notification_enabled,
                avg_cycle_length: parseInt(settings.avg_cycle_length) || 28,
                avg_period_length: parseInt(settings.avg_period_length) || 5,
                theme: theme,
                language: language
            });
            updateUser(res.data.data);
            notify('✅ Paramètres enregistrés !', 'success');
        } catch (err) {
            notify('❌ Erreur lors de l\'enregistrement', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleChangePassword = async () => {
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            notify('⚠️ Les mots de passe ne correspondent pas', 'error');
            return;
        }
        if (passwordForm.newPassword.length < 8) {
            notify('⚠️ 8 caractères minimum', 'error');
            return;
        }
        setLoading(true);
        try {
            await api.put('/auth/profile', { password: passwordForm.newPassword });
            notify('✅ Mot de passe changé !', 'success');
            setShowPasswordForm(false);
            setPasswordForm({ newPassword: '', confirmPassword: '' });
        } catch (err) {
            notify('❌ Erreur', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteAccount = async () => {
        if (window.confirm('⚠️ Voulez-vous vraiment supprimer votre compte ? Cette action est irréversible.')) {
            try {
                await api.delete('/auth/account', { data: { password: '' } });
                notify('💔 Compte supprimé', 'info');
                logout();
            } catch (err) {
                notify('❌ Erreur', 'error');
            }
        }
    };

    const updateCycleLength = (delta) => {
        setSettings(prev => ({
            ...prev,
            avg_cycle_length: Math.max(15, Math.min(45, (parseInt(prev.avg_cycle_length) || 28) + delta))
        }));
    };

    const updatePeriodLength = (delta) => {
        setSettings(prev => ({
            ...prev,
            avg_period_length: Math.max(1, Math.min(10, (parseInt(prev.avg_period_length) || 5) + delta))
        }));
    };

    const tabs = [
        { id: 'notifications', label: TITRES.notifications, icone: <FiBell /> },
        { id: 'appearance', label: TITRES.appearance, icone: theme === 'LIGHT' ? <FiSun /> : <FiMoon /> },
        { id: 'cycle', label: TITRES.cycle, icone: <FiDroplet /> },
        { id: 'security', label: TITRES.security, icone: <FiShield /> },
        { id: 'danger', label: TITRES.danger, icone: <FiTrash2 /> }
    ];

    // ==========================================
    // RENDU
    // ==========================================
    return (
        <div style={styles.container}>
            <EnTete />
            <div style={styles.layout}>
                <Sidebar tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />
                <div style={styles.content}>
                    <div style={styles.card}>
                        {activeTab === 'notifications' && (
                            <OngletNotifications
                                settings={settings}
                                notificationDetails={notificationDetails}
                                onSettingsChange={setSettings}
                                onDetailsChange={setNotificationDetails}
                            />
                        )}
                        {activeTab === 'appearance' && (
                            <OngletApparence
                                theme={theme}
                                language={language}
                                onThemeChange={setTheme}
                                onLanguageChange={setLanguage}
                            />
                        )}
                        {activeTab === 'cycle' && (
                            <OngletCycle
                                settings={settings}
                                onUpdateCycle={updateCycleLength}
                                onUpdatePeriod={updatePeriodLength}
                            />
                        )}
                        {activeTab === 'security' && (
                            <OngletSecurite
                                showForm={showPasswordForm}
                                passwordForm={passwordForm}
                                loading={loading}
                                onShowForm={setShowPasswordForm}
                                onFormChange={setPasswordForm}
                                onSubmit={handleChangePassword}
                            />
                        )}
                        {activeTab === 'danger' && (
                            <OngletDanger onDelete={handleDeleteAccount} />
                        )}
                        {activeTab !== 'danger' && (
                            <BoutonSauvegarde loading={loading} onSave={handleSaveSettings} />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

// ==========================================
// SOUS-COMPOSANTS
// ==========================================

const EnTete = () => (
    <div style={styles.enTete}>
        <h1 style={styles.enTete.titre}>⚙️ Paramètres</h1>
        <p style={styles.enTete.sousTitre}>Personnalisez votre expérience</p>
    </div>
);

const Sidebar = ({ tabs, activeTab, onTabChange }) => (
    <div style={styles.sidebar}>
        {tabs.map(tab => (
            <button key={tab.id} onClick={() => onTabChange(tab.id)}
                style={{
                    ...styles.sidebar.btn,
                    fontWeight: activeTab === tab.id ? 600 : 400,
                    color: activeTab === tab.id ? '#D4A5C8' : '#8B7E84',
                    background: activeTab === tab.id ? '#FDF0F7' : 'transparent'
                }}>
                {tab.icone} {tab.label}
            </button>
        ))}
    </div>
);

const OngletNotifications = ({ settings, notificationDetails, onSettingsChange, onDetailsChange }) => (
    <div>
        <TitreSection icone={<FiBell style={{ color: '#D4A5C8' }} />} texte={TITRES.notifications} />
        <LigneSetting label="Notifications push" desc={DESCRIPTIONS.push}>
            <Toggle actif={settings.notification_enabled}
                onChange={() => onSettingsChange({ ...settings, notification_enabled: !settings.notification_enabled })} />
        </LigneSetting>
        <Separateur />
        {[
            { k: 'period_prediction', l: 'Prédiction des règles', d: 'Rappel avant les prochaines règles', i: '📅' },
            { k: 'ovulation_alert', l: 'Alerte ovulation', d: 'Notification le jour de l\'ovulation', i: '🥚' },
            { k: 'fertile_window', l: 'Fenêtre fertile', d: 'Début de la période fertile', i: '✨' },
            { k: 'pill_reminder', l: 'Rappel pilule', d: 'Rappel quotidien de prise de pilule', i: '💊' },
            { k: 'daily_tip', l: 'Astuce du jour', d: 'Conseil quotidien personnalisé', i: '💡' },
            { k: 'weekly_report', l: 'Rapport hebdomadaire', d: 'Résumé de votre semaine', i: '📊' }
        ].map(item => (
            <LigneSetting key={item.k} label={item.l} desc={item.d} emoji={item.i}>
                <Toggle actif={notificationDetails[item.k]}
                    onChange={() => onDetailsChange({ ...notificationDetails, [item.k]: !notificationDetails[item.k] })} />
            </LigneSetting>
        ))}
    </div>
);

const OngletApparence = ({ theme, language, onThemeChange, onLanguageChange }) => (
    <div>
        <TitreSection icone={theme === 'LIGHT' ? <FiSun style={{ color: '#FFB88C' }} /> : <FiMoon style={{ color: '#7B68EE' }} />} texte={TITRES.appearance} />
        <Label>{DESCRIPTIONS.theme}</Label>
        <div style={styles.deuxColonnes}>
            <CarteTheme actif={theme === 'LIGHT'} onClick={() => onThemeChange('LIGHT')} emoji="☀️" titre="Clair" desc={DESCRIPTIONS.light} />
            <CarteTheme actif={theme === 'DARK'} onClick={() => onThemeChange('DARK')} emoji="🌙" titre="Sombre" desc={DESCRIPTIONS.dark} />
        </div>
        <Label>{DESCRIPTIONS.language}</Label>
        <div style={styles.deuxColonnes}>
            <CarteLangue actif={language === 'fr'} onClick={() => onLanguageChange('fr')} drapeau="🇫🇷" label="Français" />
            <CarteLangue actif={language === 'mg'} onClick={() => onLanguageChange('mg')} drapeau="🇲🇬" label="Malagasy" />
        </div>
    </div>
);

const OngletCycle = ({ settings, onUpdateCycle, onUpdatePeriod }) => (
    <div>
        <TitreSection icone={<FiDroplet style={{ color: '#FF8B8B' }} />} texte={TITRES.cycle} />
        <LigneSetting label="Durée moyenne du cycle" desc={DESCRIPTIONS.cycleLength}>
            <Stepper valeur={settings.avg_cycle_length || 28} onMinus={() => onUpdateCycle(-1)} onPlus={() => onUpdateCycle(1)} unite="jours" />
        </LigneSetting>
        <Separateur />
        <LigneSetting label="Durée moyenne des règles" desc={DESCRIPTIONS.periodLength}>
            <Stepper valeur={settings.avg_period_length || 5} onMinus={() => onUpdatePeriod(-1)} onPlus={() => onUpdatePeriod(1)} unite="jours" />
        </LigneSetting>
        <div style={styles.resumeCycle}>
            <span>📅</span>
            <p>Cycle de {settings.avg_cycle_length || 28} jours • Règles de {settings.avg_period_length || 5} jours • Ovulation vers J{(settings.avg_cycle_length || 28) - 14}</p>
        </div>
    </div>
);

const OngletSecurite = ({ showForm, passwordForm, loading, onShowForm, onFormChange, onSubmit }) => (
    <div>
        <TitreSection icone={<FiShield style={{ color: '#7BC88F' }} />} texte={TITRES.security} />
        {!showForm ? (
            <button onClick={() => onShowForm(true)} style={styles.boutonPlein}>
                <FiLock /> Changer mon mot de passe
            </button>
        ) : (
            <div style={styles.formPassword}>
                <input type="password" placeholder="Nouveau mot de passe" value={passwordForm.newPassword}
                    onChange={e => onFormChange({ ...passwordForm, newPassword: e.target.value })} style={styles.input} />
                <input type="password" placeholder="Confirmer le mot de passe" value={passwordForm.confirmPassword}
                    onChange={e => onFormChange({ ...passwordForm, confirmPassword: e.target.value })} style={styles.input} />
                <div style={styles.formActions}>
                    <button onClick={onSubmit} disabled={loading} style={styles.boutonSave}>
                        {loading ? '...' : 'Changer le mot de passe'}
                    </button>
                    <button onClick={() => onShowForm(false)} style={styles.boutonCancel}>Annuler</button>
                </div>
            </div>
        )}
    </div>
);

const OngletDanger = ({ onDelete }) => (
    <div>
        <TitreSection icone={<FiTrash2 />} texte={TITRES.danger} couleur="#E88B8B" />
        <div style={styles.dangerBox}>
            <p style={styles.dangerTitle}>⚠️ Supprimer mon compte</p>
            <p style={styles.dangerDesc}>{DESCRIPTIONS.deleteWarning}</p>
            <button onClick={onDelete} style={styles.dangerBtn}>
                <FiTrash2 /> Supprimer définitivement mon compte
            </button>
        </div>
    </div>
);

const BoutonSauvegarde = ({ loading, onSave }) => (
    <div style={styles.saveSection}>
        <button onClick={onSave} disabled={loading} style={styles.saveBtn}>
            <FiSave /> {loading ? '...' : 'Enregistrer les modifications'}
        </button>
    </div>
);

// ==========================================
// COMPOSANTS ATOMIQUES
// ==========================================

const TitreSection = ({ icone, texte, couleur }) => (
    <h3 style={{ ...styles.sectionTitle, color: couleur || '#4A3F47' }}>{icone} {texte}</h3>
);

const LigneSetting = ({ label, desc, emoji, children }) => (
    <div style={styles.ligneSetting}>
        <div style={styles.ligneSetting.gauche}>
            {emoji && <span style={{ fontSize: '1.3rem' }}>{emoji}</span>}
            <div>
                <p style={styles.ligneSetting.label}>{label}</p>
                {desc && <p style={styles.ligneSetting.desc}>{desc}</p>}
            </div>
        </div>
        {children}
    </div>
);

const Toggle = ({ actif, onChange }) => (
    <button onClick={onChange} style={styles.toggle(actif)}>
        <div style={styles.toggleDot(actif)}></div>
    </button>
);

const Stepper = ({ valeur, onMinus, onPlus, unite }) => (
    <div style={styles.stepper}>
        <button onClick={onMinus} style={styles.stepperBtn}>−</button>
        <span style={styles.stepperValue}>{valeur}</span>
        <button onClick={onPlus} style={styles.stepperBtn}>+</button>
        <span style={styles.stepperUnit}>{unite}</span>
    </div>
);

const CarteTheme = ({ actif, onClick, emoji, titre, desc }) => (
    <button onClick={onClick} style={styles.carteTheme(actif)}>
        <span style={{ fontSize: '2rem' }}>{emoji}</span>
        <p style={{ fontWeight: 600, color: '#4A3F47', margin: '8px 0 0' }}>{titre}</p>
        <p style={{ fontSize: '0.75rem', color: '#8B7E84', margin: '4px 0 0' }}>{desc}</p>
    </button>
);

const CarteLangue = ({ actif, onClick, drapeau, label }) => (
    <button onClick={onClick} style={styles.carteLangue(actif)}>
        {drapeau} {label} {actif && <FiCheck style={{ color: '#D4A5C8' }} />}
    </button>
);

const Separateur = () => <div style={styles.separateur}></div>;
const Label = ({ children }) => <p style={styles.label}>{children}</p>;

// ==========================================
// STYLES
// ==========================================
const styles = {
    container: { maxWidth: 800, margin: '0 auto', padding: '0 12px', fontFamily: "'Segoe UI', system-ui, sans-serif" },
    enTete: {
        marginBottom: 28,
        titre: { fontSize: '1.8rem', color: '#4A3F47', margin: 0 },
        sousTitre: { color: '#8B7E84', marginTop: 4 }
    },
    layout: { display: 'flex', gap: 20, flexWrap: 'wrap' },
    content: { flex: 1, minWidth: 280 },
    card: { background: 'white', borderRadius: 20, padding: 28, boxShadow: '0 2px 12px rgba(180,140,160,0.08)' },

    sidebar: {
        width: 200, background: 'white', borderRadius: 16, padding: 8,
        boxShadow: '0 2px 8px rgba(180,140,160,0.06)', height: 'fit-content',
        btn: {
            display: 'flex', alignItems: 'center', gap: 10, width: '100%',
            padding: '12px 16px', border: 'none', borderRadius: 10,
            cursor: 'pointer', fontSize: '0.9rem', marginBottom: 2, transition: 'all 0.2s'
        }
    },

    sectionTitle: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24, fontSize: '1.1rem' },
    ligneSetting: {
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', gap: 16,
        gauche: { display: 'flex', alignItems: 'center', gap: 10 },
        label: { fontWeight: 600, color: '#4A3F47', margin: 0, fontSize: '0.9rem' },
        desc: { color: '#8B7E84', fontSize: '0.75rem', margin: '2px 0 0' }
    },
    label: { fontWeight: 600, color: '#4A3F47', margin: '0 0 8px', fontSize: '0.9rem' },

    toggle: (actif) => ({
        width: 48, height: 28, borderRadius: 14, border: 'none',
        background: actif ? '#B5E8C3' : '#E8D5E0',
        cursor: 'pointer', position: 'relative', transition: 'all 0.3s', flexShrink: 0
    }),
    toggleDot: (actif) => ({
        width: 22, height: 22, borderRadius: '50%', background: 'white',
        position: 'absolute', top: 3, left: actif ? 23 : 3,
        transition: 'all 0.3s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
    }),

    stepper: { display: 'flex', alignItems: 'center', gap: 8 },
    stepperBtn: { width: 32, height: 32, borderRadius: 8, border: '2px solid #E8D5E0', background: 'white', cursor: 'pointer', fontSize: '1.1rem', color: '#D4A5C8', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' },
    stepperValue: { fontSize: '1.2rem', fontWeight: 600, color: '#4A3F47', minWidth: 30, textAlign: 'center' },
    stepperUnit: { color: '#8B7E84', fontSize: '0.85rem' },

    deuxColonnes: { display: 'flex', gap: 12, marginBottom: 24 },
    carteTheme: (actif) => ({
        flex: 1, padding: 20, borderRadius: 16, cursor: 'pointer',
        border: actif ? '2px solid #D4A5C8' : '2px solid #E8D5E0',
        background: actif ? '#FDF0F7' : 'white', textAlign: 'center', transition: 'all 0.2s'
    }),
    carteLangue: (actif) => ({
        flex: 1, padding: 14, borderRadius: 12, cursor: 'pointer',
        border: actif ? '2px solid #D4A5C8' : '2px solid #E8D5E0',
        background: actif ? '#FDF0F7' : 'white',
        fontWeight: actif ? 600 : 400, color: '#4A3F47', fontSize: '0.95rem',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
    }),

    resumeCycle: { background: '#FDF6F9', borderRadius: 16, padding: 20, marginTop: 24, display: 'flex', alignItems: 'center', gap: 16 },

    boutonPlein: { display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: 16, borderRadius: 12, border: '2px solid #E8D5E0', background: 'white', cursor: 'pointer', color: '#4A3F47', fontSize: '0.95rem' },
    formPassword: { display: 'flex', flexDirection: 'column', gap: 12 },
    formActions: { display: 'flex', gap: 8 },
    boutonSave: { flex: 1, padding: 12, borderRadius: 12, background: '#D4A5C8', color: 'white', border: 'none', fontWeight: 600, cursor: 'pointer' },
    boutonCancel: { padding: '12px 20px', borderRadius: 12, border: '2px solid #E8D5E0', background: 'white', color: '#8B7E84', cursor: 'pointer' },
    input: { padding: '12px 16px', borderRadius: 12, border: '2px solid #E8D5E0', fontSize: '0.95rem', color: '#4A3F47', outline: 'none', width: '100%' },

    dangerBox: { background: '#FFF5F5', borderRadius: 16, padding: 24, border: '2px solid #FFB8B8' },
    dangerTitle: { fontWeight: 600, color: '#E88B8B', marginBottom: 8 },
    dangerDesc: { color: '#8B7E84', fontSize: '0.9rem', marginBottom: 16 },
    dangerBtn: { padding: '12px 24px', borderRadius: 12, background: '#E88B8B', color: 'white', border: 'none', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 },

    saveSection: { marginTop: 32, paddingTop: 24, borderTop: '1px solid #F0E8ED' },
    saveBtn: { width: '100%', padding: 14, borderRadius: 12, background: 'linear-gradient(135deg, #D4A5C8, #B0889E)', color: 'white', border: 'none', fontWeight: 600, fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 },
    separateur: { borderTop: '1px solid #F0E8ED', margin: '12px 0' }
};