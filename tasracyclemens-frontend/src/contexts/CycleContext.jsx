import { createContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

export const CycleContext = createContext(null);

export const CycleProvider = ({ children }) => {
    const [currentCycle, setCurrentCycle] = useState(null);
    const [predictions, setPredictions] = useState(null);
    const [cycles, setCycles] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    const loadAll = useCallback(async () => {
        try {
            setLoading(true);
            const [cycleRes, predRes, cyclesRes, statsRes] = await Promise.all([
                api.get('/cycles/current'),
                api.get('/predictions'),
                api.get('/cycles?page=1&limit=24'),
                api.get('/cycles/stats')
            ]);
            setCurrentCycle(cycleRes.data.data);
            setPredictions(predRes.data.data);
            setCycles(cyclesRes.data.data || []);
            setStats(statsRes.data.data);
        } catch (error) {
            console.error('Erreur chargement:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { loadAll(); }, [loadAll]);

    // CREATE
    const addCycle = async (data) => {
        const res = await api.post('/cycles', data);
        await loadAll();
        return res.data.data;
    };

    // UPDATE
    const updateCycle = async (id, data) => {
        const res = await api.put(`/cycles/${id}`, data);
        await loadAll();
        return res.data.data;
    };

    // DELETE
    const deleteCycle = async (id) => {
        const res = await api.delete(`/cycles/${id}`);
        await loadAll();
        return res.data.data;
    };

    // Rafraîchir les prédictions
    const refreshPredictions = async () => {
        const res = await api.post('/predictions/calculate');
        setPredictions(res.data.data);
        return res.data.data;
    };

    return (
        <CycleContext.Provider value={{
            currentCycle, predictions, cycles, stats, loading,
            addCycle, updateCycle, deleteCycle, refreshPredictions, loadAll
        }}>
            {children}
        </CycleContext.Provider>
    );
};
