const translations = {
    fr: { welcome: 'Bienvenue', error: 'Erreur' },
    en: { welcome: 'Welcome', error: 'Error' }
};
module.exports = (lang='fr') => translations[lang] || translations.fr;