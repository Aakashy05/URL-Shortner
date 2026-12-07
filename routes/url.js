import express from 'express';
import handleGenerateShortURL from '../controllers/handleGenerateShortURL.js';

const app=express.Router();

// The redirect route (GET /url/:shortId) is registered publicly in index.js.
app.post('/', handleGenerateShortURL);

export default app;
