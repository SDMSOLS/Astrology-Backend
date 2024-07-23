var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    review = new Schema(
        {
            order: {
                type: ObjectId,
                default: null,
                ref: "order",
            },
            restaurant: {
                type: ObjectId,
                default: null,
                ref: "restaurant",
            },
            user: {
                type: ObjectId,
                default: null,
                ref: "user",
            },
            rating: {
                type: Number,
                default: 0
            },
            description: {
                type: String,
                default: null,
            },
            isActive: {
                type: Boolean,
                default: false
            },
        },
        {
            timestamps: true
        }
    );
review.plugin(mongoosePaginate);
module.exports = mongoose.model("review", review, "review");


