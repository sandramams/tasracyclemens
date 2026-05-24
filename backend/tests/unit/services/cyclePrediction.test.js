describe('CyclePredictionService', () => {
    it('should calculate averages correctly', () => {
        const service = require('../../../src/services/cyclePrediction.service');
        const cycles = [
            { cycle_length: 28, period_length: 5 },
            { cycle_length: 30, period_length: 6 },
            { cycle_length: 27, period_length: 4 }
        ];
        const avg = service.calculateAverages(cycles);
        expect(avg.avgCycleLength).toBe(28);
        expect(avg.avgPeriodLength).toBe(5);
    });
    it('should return default values for empty cycles', () => {
        const service = require('../../../src/services/cyclePrediction.service');
        const avg = service.calculateAverages([]);
        expect(avg.avgCycleLength).toBe(28);
    });
});
