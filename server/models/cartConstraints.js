var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    cartConstraints = new Schema(
        {
            couponId: {
                type: ObjectId,
                default: null,
                ref: "vouchers",
            },
            minValue: {
                type: String,
                default: null,
            },
            maxValue: {
                type: String,
                default: null,
            },
            minItem: {
                type: Number,
                default: 0
            },
            maxItem: {
                type: Number,
                default: 0
            },
        },
        {
            timestamps: true
        }
    );
cartConstraints.plugin(mongoosePaginate);
module.exports = mongoose.model("cartConstraints", cartConstraints, "cartConstraints");


