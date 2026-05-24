describe('FertilityService', () => {
    it('should calculate ovulation date correctly', () => {
        const service = require('../../../src/services/fertility.service');
        const ovulation = service.calculateOvulationDate('2026-05-28');
        expect(ovulation).toBe('2026-05-14');
    });
    it('should calculate fertile window', () => {
        const service = require('../../../src/services/fertility.service');
        const window = service.calculateFertileWindow('2026-05-14');
        expect(window.start).toBe('2026-05-09');
        expect(window.end).toBe('2026-05-15');
    });
});
