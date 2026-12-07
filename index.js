import express from 'express';
import mongoose from 'mongoose';
import userauth from './routes/auth.js';
import cookieParser from 'cookie-parser';
import restrictToLogInuser from './Middleware/authorizeUserByCookie.js';
import shortIdGen from './routes/url.js';
import handleRedirectedURL from './controllers/handleRedirectedURL.js';
import staticRoute from './routes/staticRoute.js';
import path from 'path';
import dotenv from 'dotenv';


const app=express();
const port=4000;
dotenv.config();

app.set("view engine", "ejs");
app.set('views', path.resolve("./views"));
app.use(express.json());
app.use(express.urlencoded({extended: false}));
app.use(cookieParser());
app.use(express.static(path.resolve('./public')));

app.use('/auth', userauth);
// Public: anyone with a short link can follow it, logged in or not.
app.get('/url/:shortId', handleRedirectedURL);
// Protected: only logged-in users can create short links.
app.use('/url',restrictToLogInuser,shortIdGen);
app.use('/home', staticRoute);

mongoose.connect(process.env.MONGODB_URL)
.then(function() {
    console.log('The Database is connected');
    app.listen(port, function() {
        console.log(`The server is up at ${port}`);
    });
})
