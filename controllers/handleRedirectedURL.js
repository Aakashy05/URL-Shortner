import urlSchema from '../models/urlSchema.js';

async function handleRedirectedURL(req, res) {
    const shortId= req.params.shortId;

    // Find the link and record the visit in one query.
    const entry= await urlSchema.findOneAndUpdate({ shortId }, {
        $push: { visitHistory: { timestamp: Date.now() } },
        $inc: { clickimpression: 1 }
    },
        { new: true }
    );

    if(!entry || !entry.redirectedURL) return res.status(404).send('url not found');

    return res.redirect(entry.redirectedURL);
}

export default handleRedirectedURL;