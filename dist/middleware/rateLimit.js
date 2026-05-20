"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rateLimit = void 0;
const store = {};
const RATE_LIMIT_WINDOW = 60000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 100; // requests per minute
const rateLimit = (req, res, next) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    if (!store[ip]) {
        store[ip] = { count: 1, resetTime: now + RATE_LIMIT_WINDOW };
        return next();
    }
    const record = store[ip];
    if (now > record.resetTime) {
        record.count = 1;
        record.resetTime = now + RATE_LIMIT_WINDOW;
        return next();
    }
    record.count++;
    if (record.count > RATE_LIMIT_MAX_REQUESTS) {
        res.status(429).json({
            error: 'Too many requests',
            retryAfter: Math.ceil((record.resetTime - now) / 1000),
        });
        return;
    }
    next();
};
exports.rateLimit = rateLimit;
// Cleanup old entries periodically (every 5 minutes)
setInterval(() => {
    const now = Date.now();
    Object.keys(store).forEach((ip) => {
        if (now > store[ip].resetTime) {
            delete store[ip];
        }
    });
}, 5 * 60 * 1000);
//# sourceMappingURL=rateLimit.js.map