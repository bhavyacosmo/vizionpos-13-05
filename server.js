import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS for development (useful if running frontend via Live Server on a different port)
app.use(cors());

// Configure JSON parser with a 50MB limit to accommodate large Base64-encoded file uploads
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Serve static frontend files from the workspace directory
app.use(express.static(__dirname));

// Proxy endpoint for form submission
app.post('/api/submit-application', async (req, res) => {
    console.log(`[Proxy Server] Received payment terminal request submission at ${new Date().toISOString()}`);

    const odooUrl = `${process.env.PT_ODOO_URL || 'http://localhost:8069'}/api/v1/payment_terminal_request`;
    const apiKey = process.env.PT_API_KEY || '';

    if (!apiKey || apiKey === 'REPLACE_WITH_YOUR_API_KEY') {
        console.warn('[Proxy Server] WARNING: PT_API_KEY is not set or is still the default template value in .env.');
    }

    try {
        console.log(`[Proxy Server] Forwarding application request to Odoo ERP at: ${odooUrl}`);
        
        const response = await fetch(odooUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Api-Key': apiKey
            },
            body: JSON.stringify(req.body)
        });

        const status = response.status;
        const responseData = await response.json().catch(() => null);

        console.log(`[Proxy Server] Odoo responded with status code: ${status}`);

        // Forward Odoo response status and data back to the client website
        if (status === 201) {
            return res.status(201).json({
                status: 'success',
                message: 'Payment Terminal request created successfully in Odoo.',
                result: responseData?.result || {}
            });
        } else if (status === 400) {
            return res.status(400).json({
                status: 'error',
                message: responseData?.message || 'Validation failed on Odoo server.',
                errors: responseData?.errors || {}
            });
        } else if (status === 401) {
            return res.status(401).json({
                status: 'error',
                message: 'Unauthorized: Invalid or missing API key on Odoo ERP server.'
            });
        } else {
            return res.status(status || 500).json({
                status: 'error',
                message: responseData?.message || `Odoo server returned an unexpected error (Status: ${status}).`
            });
        }
    } catch (error) {
        console.error('[Proxy Server] Error connecting to Odoo ERP:', error.message);
        return res.status(502).json({
            status: 'error',
            message: `Bad Gateway: Could not connect to the Odoo server at ${process.env.PT_ODOO_URL || 'http://localhost:8069'}. Make sure your Odoo instance is running.`
        });
    }
});

// Fallback to index.html for undefined routes (supporting SPA routing if needed)
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`\n======================================================`);
    console.log(`🚀 VizionPOS Proxy Server is running on port ${PORT}`);
    console.log(`👉 Access the website at: http://localhost:${PORT}`);
    console.log(`👉 API submission proxy: http://localhost:${PORT}/api/submit-application`);
    console.log(`======================================================\n`);
});
