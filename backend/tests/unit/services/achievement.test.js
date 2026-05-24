describe('AchievementService', () => {
    it('should have all achievements defined', () => {
        const service = require('../../../src/services/achievement.service');
        expect(service.ACHIEVEMENTS).toBeDefined();
        expect(service.ACHIEVEMENTS.FIRST_LOG).toBeDefined();
        expect(service.ACHIEVEMENTS.STREAK_7).toBeDefined();
    });
});
