var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    couponType = new Schema(
        {
            category: {
                type: String,
                default: null,
            },
            food: {
                type: String,
                default: null,
            },
            order: {
                type: String,
                default: null,
            },
        },
        {
            timestamps: true
        }
    );
couponType.plugin(mongoosePaginate);
module.exports = mongoose.model("couponType", couponType, "couponType");


