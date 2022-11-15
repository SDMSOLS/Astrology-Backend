const mongoose = require('mongoose')
Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    seller = new Schema({
        companyUrl: {
            type: String,
            default: null,
        },
        description: {
            type: String,
            default: null,
        },
        averageRating: {
            type: Number,
            default: 2.5,
        },
        ratingCount: {
            type: Number,
            default: 0,
        },
        contentCategoryLocId: {
            type: ObjectId,
            default: null,
            ref: "contentDeliveryLocation",
          },
    }, {
        timestamps: true
    })
module.exports = mongoose.model('seller', seller, 'seller');
