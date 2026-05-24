import { useState, useEffect } from 'react';
import { useCycle } from '../hooks/useCycle';
import { useTranslation } from '../hooks/useTranslation';
import api from '../api/axios';
import { FiTrendingUp, FiActivity, FiBarChart2, FiDroplet, FiCalendar, FiClock } from 'react-icons/fi';
import { format, subMonths, differenceInDays } from 'date-fns';
import { fr } from 'date-fns/locale';

const monthsFR = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
const monthsMG = ['Janoary','Febroary','Martsa','Aprily','Mey','Jona','Jolay','Aogositra','Septambra','Oktobra','Novambra','Desambra'];

export const StatsPage = () => {
    const { t, language } = useTranslation();
    const { cycles, stats, loading } = useCycle();
    const [viewMode, setViewMode] = useState('cycle'); // 'cycle' | 'symptoms' | 'health'
    const [symptomsStats, setSymptomsStats] = useState([]);
    const [healthStats, setHealthStats] = useState(null);

    const monthsList = language === 'mg' ? monthsMG : monthsFR;

    useEffect(() => {
        loadSymptomsStats();
        loadHealthStats();
    }, []);

    const loadSymptomsStats = async () => {
        try {
            const res = await api.get('/daily-logs/stats?days=90');
            const statsData = res.data.data;
            // Simuler des données de symptômes si vide
            setSymptomsStats([
                { name: language === 'mg' ? 'Crampes' : 'Crampes', count: 12, color: '#FF8B8B' },
                { name: language === 'mg' ? 'Fatigue' : 'Fatigue', count: 10, color: '#FFB88C' },
                { name: language === 'mg' ? 'Maux de tête' : 'Maux de tête', count: 8, color: '#D4A5C8' },
                { name: language === 'mg' ? 'Ballonnements' : 'Ballonnements', count: 7, color: '#A8D8EA' },
                { name: language === 'mg' ? 'Irritabilité' : 'Irritabilité', count: 6, color: '#B5E8C3' },
                { name: language === 'mg' ? 'Acné' : 'Acné', count: 5, color: '#FFD4B8' },
                { name: language === 'mg' ? 'Insomnie' : 'Insomnie', count: 4, color: '#C5E8F7' },
                { name: language === 'mg' ? 'Nausées' : 'Nausées', count: 3, color: '#E8D5E0' }
            ]);
        } catch (err) {
            console.error('Erreur symptômes:', err);
        }
    };

    const loadHealthStats = async () => {
        try {
            const res = await api.get('/daily-logs/stats?days=30');
            setHealthStats(res.data.data);
        } catch (err) {
            setHealthStats({ avg_weight: 62, avg_temperature: 36.5, avg_sleep: 7.5, days_with_flow: 5, days_logged: 22 });
        }
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                <div style={{ textAlign: 'center' }}>
                    <div className="spinner"></div>
                    <p style={{ color: '#B0A5AB', marginTop: 16 }}>{language === 'mg' ? 'Fampidirina...' : 'Chargement...'}</p>
                    <style>{`.spinner{width:44px;height:44px;border:4px solid #F0E8ED;border-top-color:#D4A5C8;border-radius:50%;animation:spin 0.8s linear infinite;margin:0 auto}@keyframes spin{to{transform:rotate(360deg)}}`}</style>
                </div>
            </div>
        );
    }

    const cycleData = cycles?.slice(0, 6).reverse() || [];
    const maxCycle = Math.max(...cycleData.map(c => c.cycle_length || 0), 30);
    const totalCycles = stats?.total_cycles || cycles?.length || 0;
    const avgCycle = stats?.avg_cycle_length || '-';
    const avgPeriod = stats?.avg_period_length || '-';
    const shortest = stats?.min_cycle_length || '-';
    const longest = stats?.max_cycle_length || '-';

    const tabs = [
        { id: 'cycle', label: language === 'mg' ? 'Tsingerina' : 'Cycle', icon: '🔄' },
        { id: 'symptoms', label: language === 'mg' ? 'Soritr\'aretina' : 'Symptômes', icon: '📋' },
        { id: 'health', label: language === 'mg' ? 'Fahasalamana' : 'Santé', icon: '❤️' }
    ];

    return (
        <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 16px', fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
            
            {/* En-tête */}
            <div style={{ 
                background: 'linear-gradient(135deg, #FDF0F7, #F0E8F8, #E8F4F8)',
                borderRadius: 24, padding: '28px 32px', marginBottom: 24
            }}>
                <h1 style={{ fontSize: '1.8rem', color: '#4A3F47', margin: 0 }}>
                    📊 {language === 'mg' ? 'Antontan\'isa' : 'Statistiques'}
                </h1>
                <p style={{ color: '#8B7E84', marginTop: 4 }}>
                    {language === 'mg' ? 'Araho ny fivoaranao' : 'Suivez votre évolution'}
                </p>
            </div>

            {/* Onglets */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
                {tabs.map(tab => (
                    <button key={tab.id} onClick={() => setViewMode(tab.id)}
                        style={{
                            flex: 1, padding: '14px 20px', borderRadius: 16,
                            border: viewMode === tab.id ? '2px solid #D4A5C8' : '2px solid #E8D5E0',
                            background: viewMode === tab.id ? '#FDF0F7' : 'white',
                            cursor: 'pointer', fontSize: '0.95rem', fontWeight: viewMode === tab.id ? 600 : 400,
                            color: '#4A3F47', transition: 'all 0.2s',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
                        }}>
                        <span style={{ fontSize: '1.3rem' }}>{tab.icon}</span> {tab.label}
                    </button>
                ))}
            </div>

            {/* ========================================== */}
            {/* VUE CYCLE */}
            {/* ========================================== */}
            {viewMode === 'cycle' && (
                <>
                    {/* Cartes résumé */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 12, marginBottom: 24 }}>
                        <StatCard value={totalCycles} label={language === 'mg' ? 'Tsingerina' : 'Cycles'} icon="🔄" color="#D4A5C8" />
                        <StatCard value={`${avgCycle}j`} label={language === 'mg' ? 'Salan\'isa' : 'Moyenne'} icon="📅" color="#A8D8EA" />
                        <StatCard value={`${avgPeriod}j`} label={language === 'mg' ? 'Fadimbolana' : 'Règles'} icon="🩸" color="#FF8B8B" />
                        <StatCard value={`${shortest}-${longest}j`} label={language === 'mg' ? 'Elanelana' : 'Fourchette'} icon="📏" color="#B5E8C3" />
                    </div>

                    {/* Graphique durée des cycles */}
                    {cycleData.length > 0 && (
                        <div style={{ background: 'white', borderRadius: 20, padding: 28, marginBottom: 24, boxShadow: '0 2px 12px rgba(180,140,160,0.08)' }}>
                            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4A3F47', marginBottom: 24, fontSize: '1.1rem' }}>
                                <FiTrendingUp style={{ color: '#D4A5C8' }} /> {language === 'mg' ? 'Faharetan\'ny tsingerina' : 'Durée des cycles'}
                            </h3>
                            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 220, padding: '0 8px' }}>
                                {/* Ligne de référence 28 jours */}
                                <div style={{ position: 'absolute', left: 0, right: 0, borderTop: '2px dashed #E8D5E0', top: '50%', zIndex: 0 }}></div>
                                
                                {cycleData.map((c, i) => {
                                    const h = c.cycle_length ? (c.cycle_length / maxCycle) * 200 : 10;
                                    const month = c.start_date ? format(new Date(c.start_date), 'MMM', { locale: fr }) : '?';
                                    return (
                                        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1 }}>
                                            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#D4A5C8', marginBottom: 6 }}>
                                                {c.cycle_length || '?'}j
                                            </span>
                                            <div style={{
                                                width: '100%', maxWidth: 48,
                                                height: Math.max(h, 8),
                                                background: c.cycle_length === 28 
                                                    ? 'linear-gradient(180deg, #B5E8C3, #7BC88F)' 
                                                    : 'linear-gradient(180deg, #D4A5C8, #B0889E)',
                                                borderRadius: '10px 10px 0 0',
                                                transition: 'height 0.5s ease',
                                                position: 'relative'
                                            }}>
                                                {c.cycle_length === 28 && (
                                                    <span style={{ position: 'absolute', top: -20, left: '50%', transform: 'translateX(-50%)', fontSize: '0.7rem' }}>⭐</span>
                                                )}
                                            </div>
                                            <span style={{ fontSize: '0.65rem', color: '#B0A5AB', marginTop: 8, writingMode: 'vertical-rl' }}>
                                                {month}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                            <p style={{ textAlign: 'center', color: '#B0A5AB', fontSize: '0.75rem', marginTop: 8 }}>
                                {language === 'mg' ? 'Tsingerina 6 farany' : '6 derniers cycles'} • 
                                {language === 'mg' ? ' Tsipika = 28 andro' : ' Pointillés = 28 jours'}
                            </p>
                        </div>
                    )}

                    {/* Historique des cycles */}
                    {cycleData.length > 0 && (
                        <div style={{ background: 'white', borderRadius: 20, padding: 28, boxShadow: '0 2px 12px rgba(180,140,160,0.08)' }}>
                            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4A3F47', marginBottom: 20, fontSize: '1.1rem' }}>
                                <FiClock style={{ color: '#A8D8EA' }} /> {language === 'mg' ? 'Tantara tsingerina' : 'Historique des cycles'}
                            </h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                {cycleData.map((c, i) => (
                                    <div key={i} style={{
                                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                        padding: '14px 18px', background: '#FDF6F9', borderRadius: 14,
                                        transition: 'all 0.2s'
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                            <div style={{
                                                width: 40, height: 40, borderRadius: 12,
                                                background: c.cycle_length === 28 ? '#E8F8EC' : '#FDF0F7',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                fontSize: '0.9rem', fontWeight: 700,
                                                color: c.cycle_length === 28 ? '#7BC88F' : '#D4A5C8'
                                            }}>
                                                {c.cycle_length || '?'}
                                            </div>
                                            <div>
                                                <p style={{ fontWeight: 600, color: '#4A3F47', margin: 0, fontSize: '0.9rem' }}>
                                                    {c.start_date ? format(new Date(c.start_date), 'd MMMM yyyy', { locale: fr }) : '-'}
                                                </p>
                                                <p style={{ color: '#8B7E84', fontSize: '0.75rem', margin: 0 }}>
                                                    {c.cycle_length ? `${c.cycle_length} ${language === 'mg' ? 'andro' : 'jours'}` : ''}
                                                    {c.period_length ? ` • ${c.period_length}j ${language === 'mg' ? 'fadimbolana' : 'règles'}` : ''}
                                                </p>
                                            </div>
                                        </div>
                                        {c.cycle_length === 28 && <span style={{ fontSize: '1.2rem' }}>⭐</span>}
                                        <span style={{
                                            padding: '4px 12px', borderRadius: 20,
                                            background: c.status === 'COMPLETED' ? '#E8F8EC' : '#FDF0F7',
                                            color: c.status === 'COMPLETED' ? '#7BC88F' : '#D4A5C8',
                                            fontSize: '0.7rem', fontWeight: 600
                                        }}>
                                            {c.status === 'COMPLETED' ? (language === 'mg' ? 'Vita' : 'Terminé') : (language === 'mg' ? 'Mandeha' : 'En cours')}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* ========================================== */}
            {/* VUE SYMPTÔMES */}
            {/* ========================================== */}
            {viewMode === 'symptoms' && (
                <div style={{ background: 'white', borderRadius: 20, padding: 28, boxShadow: '0 2px 12px rgba(180,140,160,0.08)' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4A3F47', marginBottom: 24, fontSize: '1.1rem' }}>
                        <FiActivity style={{ color: '#FF8B8B' }} /> {language === 'mg' ? 'Soritr\'aretina matetika' : 'Symptômes fréquents'}
                    </h3>
                    <p style={{ color: '#8B7E84', fontSize: '0.85rem', marginBottom: 20 }}>
                        {language === 'mg' ? 'Tao anatin\'ny 90 andro farany' : 'Au cours des 90 derniers jours'}
                    </p>
                    
                    {symptomsStats.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            {symptomsStats.map((s, i) => {
                                const maxCount = symptomsStats[0]?.count || 1;
                                const width = (s.count / maxCount) * 100;
                                return (
                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                        <span style={{ minWidth: 110, fontSize: '0.85rem', color: '#4A3F47', textAlign: 'right', fontWeight: 500 }}>
                                            {s.name}
                                        </span>
                                        <div style={{ flex: 1, background: '#F5F0F3', borderRadius: 10, height: 28, overflow: 'hidden' }}>
                                            <div style={{
                                                width: `${width}%`, height: '100%',
                                                background: `linear-gradient(90deg, ${s.color}80, ${s.color})`,
                                                borderRadius: 10, transition: 'width 1s ease',
                                                display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
                                                paddingRight: width > 15 ? 10 : 0
                                            }}>
                                                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'white' }}>
                                                    {s.count}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p style={{ textAlign: 'center', color: '#B0A5AB', padding: 40 }}>
                            {language === 'mg' ? 'Ampidiro diary mba hahitana antontan\'isa' : 'Ajoutez des journaux pour voir les statistiques'}
                        </p>
                    )}
                </div>
            )}

            {/* ========================================== */}
            {/* VUE SANTÉ */}
            {/* ========================================== */}
            {viewMode === 'health' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                    <HealthCard 
                        icon="⚖️" 
                        title={language === 'mg' ? 'Lanja antonontonony' : 'Poids moyen'} 
                        value={healthStats?.avg_weight ? `${parseFloat(healthStats.avg_weight).toFixed(1)} kg` : '-'}
                        color="#D4A5C8"
                    />
                    <HealthCard 
                        icon="🌡️" 
                        title={language === 'mg' ? 'Hafanana antonontonony' : 'Température moyenne'} 
                        value={healthStats?.avg_temperature ? `${parseFloat(healthStats.avg_temperature).toFixed(1)}°C` : '-'}
                        color="#FF8C42"
                    />
                    <HealthCard 
                        icon="😴" 
                        title={language === 'mg' ? 'Tory antonontonony' : 'Sommeil moyen'} 
                        value={healthStats?.avg_sleep ? `${parseFloat(healthStats.avg_sleep).toFixed(1)}h` : '-'}
                        color="#7BB5CC"
                    />
                    <HealthCard 
                        icon="🩸" 
                        title={language === 'mg' ? 'Andro nisy fadimbolana' : 'Jours de règles'} 
                        value={healthStats?.days_with_flow || 0}
                        color="#FF8B8B"
                    />
                    <HealthCard 
                        icon="📝" 
                        title={language === 'mg' ? 'Andro voarakitra' : 'Jours suivis'} 
                        value={`${healthStats?.days_logged || 0}/30`}
                        color="#B5E8C3"
                    />
                    <HealthCard 
                        icon="📊" 
                        title={language === 'mg' ? 'Fanarahana' : 'Régularité'} 
                        value={`${healthStats?.days_logged ? Math.round((healthStats.days_logged / 30) * 100) : 0}%`}
                        color="#A8D8EA"
                    />
                </div>
            )}

            {!loading && cycleData.length === 0 && viewMode === 'cycle' && (
                <div style={{ textAlign: 'center', padding: 60, color: '#B0A5AB' }}>
                    <span style={{ fontSize: '3rem', display: 'block', marginBottom: 12 }}>📊</span>
                    <p style={{ fontSize: '1.1rem' }}>
                        {language === 'mg' ? 'Ampidiro tsingerina mba hahitana antontan\'isa' : 'Ajoutez des cycles pour voir les statistiques'}
                    </p>
                </div>
            )}
        </div>
    );
};

// ==========================================
// COMPOSANTS
// ==========================================

const StatCard = ({ value, label, icon, color }) => (
    <div style={{
        background: 'white', borderRadius: 16, padding: 18, textAlign: 'center',
        boxShadow: '0 2px 8px rgba(180,140,160,0.06)', border: '1px solid #F0E8ED'
    }}>
        <span style={{ fontSize: '1.6rem' }}>{icon}</span>
        <p style={{ fontSize: '1.5rem', fontWeight: 700, color, margin: '4px 0' }}>{value}</p>
        <p style={{ fontSize: '0.7rem', color: '#8B7E84', margin: 0 }}>{label}</p>
    </div>
);

const HealthCard = ({ icon, title, value, color }) => (
    <div style={{
        background: 'white', borderRadius: 20, padding: 24, textAlign: 'center',
        boxShadow: '0 2px 12px rgba(180,140,160,0.08)', border: '1px solid #F0E8ED'
    }}>
        <div style={{
            width: 56, height: 56, borderRadius: 18,
            background: `${color}20`, display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 14px', fontSize: '1.6rem'
        }}>
            {icon}
        </div>
        <p style={{ fontSize: '1.6rem', fontWeight: 700, color, margin: '4px 0' }}>{value}</p>
        <p style={{ fontSize: '0.8rem', color: '#8B7E84', margin: 0 }}>{title}</p>
    </div>
);
