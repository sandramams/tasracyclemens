/**
 * EVENT BUS CENTRAL
 * 
 * RÔLE : Système de communication découplée entre les modules
 * Basé sur le pattern Observer/EventEmitter
 * 
 * Permet à un module d'émettre un événement sans savoir
 * qui va l'écouter ni ce qui va être fait.
 * 
 * Exemple :
 * - Le contrôleur auth émet 'user.registered'
 * - Le listener email envoie un email de bienvenue
 * - Le listener achievement vérifie le badge "Premier pas"
 * - Le listener analytics enregistre la statistique
 * 
 * Tout cela sans que le contrôleur ne connaisse ces listeners !
 */

const EventEmitter = require('events');

class EventBus extends EventEmitter {
    
    constructor() {
        super();
        this.setMaxListeners(50); // Augmenter la limite d'écouteurs
        this.eventLog = [];        // Historique des événements (debug)
        this.maxLogSize = 1000;    // Garder max 1000 événements en mémoire
    }
    
    /**
     * Émettre un événement avec logging
     * @param {string} event - Nom de l'événement
     * @param {*} data - Données associées
     */
    emit(event, data) {
        // Logger l'événement
        this.logEvent(event, data);
        
        // Émettre l'événement
        return super.emit(event, data);
    }
    
    /**
     * Émettre un événement de manière asynchrone
     * Attend que tous les listeners aient fini
     */
    async emitAsync(event, data) {
        this.logEvent(event, data);
        
        const listeners = this.listeners(event);
        
        for (const listener of listeners) {
            try {
                await listener(data);
            } catch (error) {
                console.error(`❌ Erreur listener "${event}":`, error.message);
            }
        }
    }
    
    /**
     * Enregistrer un événement dans l'historique
     */
    logEvent(event, data) {
        const logEntry = {
            event,
            timestamp: new Date().toISOString(),
            dataSummary: this.summarizeData(data)
        };
        
        this.eventLog.push(logEntry);
        
        // Limiter la taille de l'historique
        if (this.eventLog.length > this.maxLogSize) {
            this.eventLog.shift();
        }
        
        // Logger en console en développement
        if (process.env.NODE_ENV === 'development') {
            console.log(`📡 [EVENT] ${event}`, logEntry.dataSummary);
        }
    }
    
    /**
     * Résumer les données pour le log (éviter de logger des objets volumineux)
     */
    summarizeData(data) {
        if (!data) return null;
        
        if (typeof data === 'string') return data.substring(0, 100);
        
        if (typeof data === 'object') {
            const summary = {};
            const keys = Object.keys(data).slice(0, 5);
            keys.forEach(key => {
                const value = data[key];
                if (typeof value === 'string' && value.length > 50) {
                    summary[key] = value.substring(0, 50) + '...';
                } else if (typeof value === 'object') {
                    summary[key] = '[Object]';
                } else {
                    summary[key] = value;
                }
            });
            return summary;
        }
        
        return String(data).substring(0, 100);
    }
    
    /**
     * Récupérer l'historique des événements
     */
    getHistory(limit = 50) {
        return this.eventLog.slice(-limit);
    }
    
    /**
     * Récupérer les événements par type
     */
    getEventsByType(type, limit = 50) {
        return this.eventLog
            .filter(e => e.event.startsWith(type))
            .slice(-limit);
    }
    
    /**
     * Vider l'historique
     */
    clearHistory() {
        this.eventLog = [];
    }
    
    /**
     * Afficher les statistiques des événements
     */
    getStats() {
        const stats = {};
        
        this.eventLog.forEach(entry => {
            const category = entry.event.split('.')[0];
            if (!stats[category]) {
                stats[category] = { count: 0, lastEvent: null };
            }
            stats[category].count++;
            stats[category].lastEvent = entry.timestamp;
        });
        
        return {
            totalEvents: this.eventLog.length,
            categories: stats,
            listeners: this.eventNames().length
        };
    }
}

// Singleton - Une seule instance partagée dans toute l'application
const eventBus = new EventBus();

module.exports = eventBus;