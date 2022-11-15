var mongoose = require('mongoose'),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    socialLinks = new Schema({
        facebookLink: {
            type: String
        },
        linkedinLink: {
            type: String
        },
        youtubeLink: {
            type: String
        },
        twitterLink: {
            type: String
        },
        instagramLink: {
            type: String
        },
    }, {
        timestamps: true
    })

module.exports = mongoose.model('socialLinks', socialLinks, 'socialLinks');