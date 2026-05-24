const dateHelper = require('../../../src/utils/dateHelper');
describe('dateHelper', () => {
    it('should return today', () => expect(dateHelper.today()).toMatch(/^\d{4}-\d{2}-\d{2}$/));
    it('should add days', () => expect(dateHelper.addDays('2026-01-01', 5)).toBe('2026-01-06'));
    it('should calculate days between', () => expect(dateHelper.daysBetween('2026-01-01', '2026-01-10')).toBe(9));
});
