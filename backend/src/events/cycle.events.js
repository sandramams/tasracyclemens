/**
 * ÉVÉNEMENTS LIÉS AU CYCLE MENSTRUEL
 * 
 * Événements émis :
 * - cycle.created    : Nouveau cycle créé
 * - cycle.updated    : Cycle mis à jour
 * - cycle.completed  : Cycle terminé
 * - cycle.deleted    : Cycle supprimé
 * - period.started   : Règles commencées
 * - period.ended     : Règles terminées
 * - ovulation.detected : Ovulation détectée
 * - prediction.updated : Prédictions mises à jour
 */

const eventBus = require('./eventBus');

class CycleEvents {
    
    /**
     * Émettre quand un cycle est créé
     */
    static cycleCreated(userId, cycle) {
        eventBus.emit('cycle.created', {
            userId,
            cycleId: cycle.id,
            startDate: cycle.start_date,
            timestamp: new Date().toISOString()
        });
    }
    
    /**
     * Émettre quand un cycle est mis à jour
     */
    static cycleUpdated(userId, cycle, changes) {
        eventBus.emit('cycle.updated', {
            userId,
            cycleId: cycle.id,
            changes,
            timestamp: new Date().toISOString()
        });
    }
    
    /**
     * Émettre quand un cycle est terminé
     */
    static cycleCompleted(userId, cycle) {
        eventBus.emit('cycle.completed', {
            userId,
            cycleId: cycle.id,
            cycleLength: cycle.cycle_length,
            periodLength: cycle.period_length,
            timestamp: new Date().toISOString()
        });
    }
    
    /**
     * Émettre quand les règles commencent
     */
    static periodStarted(userId, date) {
        eventBus.emit('period.started', {
            userId,
            date,
            timestamp: new Date().toISOString()
        });
    }
    
    /**
     * Émettre quand les règles se terminent
     */
    static periodEnded(userId, date, duration) {
        eventBus.emit('period.ended', {
            userId,
            date,
            duration,
            timestamp: new Date().toISOString()
        });
    }
    
    /**
     * Émettre quand l'ovulation est détectée
     */
    static ovulationDetected(userId, date, method) {
        eventBus.emit('ovulation.detected', {
            userId,
            date,
            method,
            timestamp: new Date().toISOString()
        });
    }
    
    /**
     * Émettre quand les prédictions sont mises à jour
     */
    static predictionUpdated(userId, predictions) {
        eventBus.emit('prediction.updated', {
            userId,
            nextPeriodDate: predictions.predicted_period_start,
            ovulationDate: predictions.predicted_ovulation_date,
            confidence: predictions.confidence_score,
            timestamp: new Date().toISOString()
        });
    }
    
    /**
     * Émettre quand la fenêtre fertile commence
     */
    static fertileWindowStarted(userId, startDate, endDate) {
        eventBus.emit('fertile_window.started', {
            userId,
            startDate,
            endDate,
            timestamp: new Date().toISOString()
        });
    }
}

module.exports = CycleEvents;