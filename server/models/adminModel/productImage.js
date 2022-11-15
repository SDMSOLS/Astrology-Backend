
const mongoose = require('mongoose')
Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    productImage = new Schema({
        productId: {
            type: ObjectId,
            default: null,
            ref: "product",
        },
        imageUrl: {
            type: String,
            default: null,
        }
    }, {
        timestamps: true
    })
module.exports = mongoose.model('productImage', productImage, 'productImage');
