var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    offerRestaurant = new Schema(
        {

            name: {
                type: String,
                default: null,
            },
            image: {
                type: String,
                default: null,
            },
            fileName: {
                type: String,
                default: null,
            },
            address: {
                type: String,
                default: null,
            },
            location: {
                type: ObjectId,
                default: null,
                ref: "point",
            },
            deliveryCharges: {
                type: String,
                default: null,
            },
            categories: {
                type: ObjectId,
                default: null,
                ref: "category",
            },

        },
        {
            timestamps: true
        }
    );
offerRestaurant.plugin(mongoosePaginate);
module.exports = mongoose.model("offerRestaurant", offerRestaurant, "offerRestaurant");


