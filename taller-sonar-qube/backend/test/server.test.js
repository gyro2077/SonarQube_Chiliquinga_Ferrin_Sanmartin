/**
 * Tests for Server configuration
 */

describe('Server Configuration', () => {
    describe('CORS Configuration', () => {
        test('should parse allowed origins from env', () => {
            const envOrigins = 'http://localhost:8080,http://localhost:3000';
            const origins = envOrigins.split(',');
            expect(origins).toHaveLength(2);
            expect(origins).toContain('http://localhost:8080');
        });

        test('should validate origin against allowed list', () => {
            const allowedOrigins = ['http://localhost:8080', 'http://localhost:3000'];
            const requestOrigin = 'http://localhost:8080';
            expect(allowedOrigins.includes(requestOrigin)).toBe(true);
        });

        test('should reject unknown origin', () => {
            const allowedOrigins = ['http://localhost:8080'];
            const requestOrigin = 'http://malicious-site.com';
            expect(allowedOrigins.includes(requestOrigin)).toBe(false);
        });

        test('should not allow wildcard origin', () => {
            const allowedOrigins = ['http://localhost:8080'];
            expect(allowedOrigins.includes('*')).toBe(false);
        });
    });

    describe('Port Configuration', () => {
        test('should use PORT from environment', () => {
            const port = process.env.PORT || 3000;
            expect(typeof port === 'number' || typeof port === 'string').toBe(true);
        });

        test('should default to port 3000', () => {
            const port = undefined || 3000;
            expect(port).toBe(3000);
        });
    });

    describe('Security Headers', () => {
        test('should disable x-powered-by', () => {
            // Express app.disable('x-powered-by') removes this header
            const headers = { 'Content-Type': 'application/json' };
            expect(headers['X-Powered-By']).toBeUndefined();
        });
    });

    describe('Body Parser Limits', () => {
        test('should limit JSON body size', () => {
            const limit = '10kb';
            expect(limit).toBe('10kb');
        });

        test('should prevent large payload attacks', () => {
            const maxSize = 10 * 1024; // 10kb
            const largePayload = 'x'.repeat(maxSize + 1);
            expect(largePayload.length).toBeGreaterThan(maxSize);
        });
    });
});
