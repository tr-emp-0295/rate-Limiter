
import redisClient from './redis.js';

const WINDOW_SIZE = 20;
const MAX_REQUESTS = 5;

const rateLimiter = async (req, res, next) => {
    try {
        const key = `rate-limit:${req.ip}`;
        const count = await redisClient.incr(key);

        // Set expiry only for the first request
        if (count === 1) {
            await redisClient.expire(key, WINDOW_SIZE);
        }
        // Check remaining TTL
        const remainingTime = await redisClient.ttl(key);

        // Block requests exceeding the limit
        if (count > MAX_REQUESTS) {
            res.set('Retry-After', remainingTime);

            return res.status(429).json({
                success: false,
                message: `Too many requests. Please try after ${remainingTime} seconds.`,
                retryAfter: remainingTime
            });
        }

        // Pass request to the next middleware or route
        req.rateLimit = {
            limit: MAX_REQUESTS,
            remaining: MAX_REQUESTS - count,
            resetTime: remainingTime
        };
        next();
    } catch (error) {
        console.error('Rate limiter error:', error);
        next(error);
    }
};

export default rateLimiter;
