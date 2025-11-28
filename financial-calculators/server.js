const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Serve static files from the root directory
app.use(express.static(path.join(__dirname), {
    setHeaders: (res, path) => {
        if (path.endsWith('.js')) {
            res.set('Content-Type', 'application/javascript');
            res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
        }
    }
}));

// Serve index.html for all routes to enable client-side routing
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Middleware to block direct JS file access
app.use((req, res, next) => {
    if (req.url.endsWith('.js') && req.get('Referer') === undefined) {
        res.status(403).send('Direct access to JavaScript files is not allowed.');
    } else {
        next();
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});