var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    reviewData = new Schema(
        {
            reviews: {
                type: ObjectId,
                default: null,
                ref: "review",
            },
            ratings: {
                type: String,
                default: null,
            },
            total: {
                type: Number,
                default: 0,
            },
            
        },
        {
            timestamps: true
        }
    );
reviewData.plugin(mongoosePaginate);
module.exports = mongoose.model("reviewData", reviewData, "reviewData");


