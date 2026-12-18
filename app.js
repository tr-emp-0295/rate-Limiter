import express from 'express';
import rateLimiter from './rateLimiter.Middleware.js';

const app = express();

const WINDOW_SIZE = 20;

// Apply rate limiter to this route
app.get('/rateLimiter', rateLimiter, (req, res) => {

    return res.status(200).json({
        success: true,
        message: 'Request successful',
        remainingRequests: req.rateLimit.remaining,
        resetTime: req.rateLimit.resetTime
    });
});


// App listening
app.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});
