import mongoose from 'mongoose';

const urlSchema= new mongoose.Schema({
    shortId: {
        type: String,
        required: true,
        unique: true
    },

    redirectedURL: {
        type: String,
        required: true,
    },

    clickimpression: {
        type: Number,
        default: 0,
    },

    visitHistory: [{
        timestamp: {
            type: Number,
    }}],

},
    {timestamps: true}
);

const URL= mongoose.model('url', urlSchema);

export default URL;