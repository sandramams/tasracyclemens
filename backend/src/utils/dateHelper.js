/**
 * Utilitaires de manipulation de dates
 */

class DateHelper {
    /**
     * Retourne la date d'aujourd'hui au format YYYY-MM-DD
     */
    static today() {
        return new Date().toISOString().split('T')[0];
    }

    /**
     * Vérifie si une chaîne est une date valide
     */
    static isValid(dateStr) {
        if (!dateStr) return false;
        const date = new Date(dateStr);
        return !isNaN(date.getTime());
    }

    /**
     * Ajoute des jours à une date
     */
    static addDays(dateStr, days) {
        const date = new Date(dateStr);
        date.setDate(date.getDate() + days);
        return date.toISOString().split('T')[0];
    }

    /**
     * Calcule le nombre de jours entre deux dates
     */
    static daysBetween(dateStr1, dateStr2) {
        const date1 = new Date(dateStr1);
        const date2 = new Date(dateStr2);
        return Math.ceil((date2 - date1) / (1000 * 60 * 60 * 24));
    }

    /**
     * Formate une date en français
     */
    static formatFrench(dateStr) {
        const date = new Date(dateStr);
        return date.toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    }

    /**
     * Vérifie si une date est aujourd'hui
     */
    static isToday(dateStr) {
        return dateStr === this.today();
    }

    /**
     * Vérifie si une date est dans le futur
     */
    static isFuture(dateStr) {
        return new Date(dateStr) > new Date();
    }

    /**
     * Vérifie si une date est dans le passé
     */
    static isPast(dateStr) {
        return new Date(dateStr) < new Date();
    }
}

module.exports = DateHelper;
