const crypto = require('crypto');

function createCrawlerGuard({ apiKey, signingSecret, endpoint = 'http://localhost:3001/api/v1' }) {
    const keyPrefix = apiKey.slice(0, 24);
    let queue = [];

    async function flush() {
        if (queue.length === 0) return;
        const events = queue.splice(0, 25);
        const timestamp = Date.now().toString();
        const nonce = crypto.randomUUID();
        const body = JSON.stringify({ events, timestamp: new Date().toISOString() });
        const urlPath = new URL(`${endpoint}/ingest/events`).pathname;

        const bodyHash = crypto.createHash('sha256').update(body, 'utf8').digest('hex');
        const canonicalRequest = [
            'POST',
            urlPath,
            timestamp,
            nonce,
            bodyHash,
        ].join('\n');

        const signature = crypto
            .createHmac('sha256', signingSecret)
            .update(canonicalRequest, 'utf8')
            .digest('hex');

        try {
            const resp = await fetch(`${endpoint}/ingest/events`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CG-Key-Prefix': keyPrefix,
                    'X-CG-Api-Key': apiKey,
                    'X-CG-Timestamp': timestamp,
                    'X-CG-Nonce': nonce,
                    'X-CG-Signature': signature,
                },
                body,
            });
            const text = await resp.text();
            console.log('[CrawlerGuard Ingest]', resp.status, text);
        } catch (err) {
            console.error('[CrawlerGuard Error]', err.message);
        }
    }

    const timer = setInterval(flush, 3000);
    if (timer.unref) timer.unref();

    return function crawlerGuardMiddleware(req, res, next) {
        const start = Date.now();
        res.on('finish', () => {
            const ua = req.headers['user-agent'] || '';
            const rawIp = req.ip || req.socket?.remoteAddress || '127.0.0.1';
            const clientIp = rawIp === '::1' ? '127.0.0.1' : rawIp.replace(/^::ffff:/, '');

            queue.push({
                method: req.method,
                path: req.originalUrl.split('?')[0],
                statusCode: res.statusCode,
                latencyMs: Date.now() - start,
                userAgent: ua.slice(0, 512),
                ip: clientIp,
                headerSignals: {
                    hasAcceptLang: Boolean(req.headers['accept-language']),
                    hasReferer: Boolean(req.headers['referer']),
                    isLoginPath: /login|signin|auth/i.test(req.originalUrl),
                },
                occurredAt: new Date().toISOString(),
            });
            if (queue.length >= 25) flush();
        });
        next();
    };
}

module.exports = { createCrawlerGuard };
