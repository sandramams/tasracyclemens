import { useState, useCallback } from 'react';
import { dailyLogAPI } from '../api/dailyLog.api';

export const useDailyLog = () => {
    const [todayLog, setTodayLog] = useState(null);
    const [monthLogs, setMonthLogs] = useState([]);
    const [loading, setLoading] = useState(false);

    const loadToday = useCallback(async () => {
        setLoading(true);
        try {
            const res = await dailyLogAPI.getToday();
            setTodayLog(res.data.data);
        } catch (error) {
            console.error('Erreur chargement journal:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    const loadMonth = useCallback(async (year, month) => {
        setLoading(true);
        try {
            const res = await dailyLogAPI.getByMonth(year, month);
            setMonthLogs(res.data.data?.logs || []);
        } catch (error) {
            console.error('Erreur chargement mois:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    const saveLog = async (data) => {
        const res = await dailyLogAPI.createOrUpdate(data);
        await loadToday();
        return res.data.data;
    };

    return { todayLog, monthLogs, loading, loadToday, loadMonth, saveLog };
};