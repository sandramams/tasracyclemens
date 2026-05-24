const stats = require('../../../src/utils/statisticsHelper');
describe('statisticsHelper', () => {
    it('should calculate average', () => expect(stats.avg([1,2,3,4,5])).toBe(3));
    it('should calculate median odd', () => expect(stats.median([1,2,3,4,5])).toBe(3));
    it('should calculate median even', () => expect(stats.median([1,2,3,4])).toBe(2.5));
});
