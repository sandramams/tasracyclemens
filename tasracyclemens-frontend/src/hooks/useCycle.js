import { useContext } from 'react';
import { CycleContext } from '../contexts/CycleContext';

export const useCycle = () => {
    const context = useContext(CycleContext);
    if (!context) throw new Error('useCycle doit être utilisé dans CycleProvider');
    return context;
};