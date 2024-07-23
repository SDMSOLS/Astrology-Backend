var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    couponGroup = new Schema(
        {
            code: {
                type: String,
                default: null,
            },
            isActive: {
                type: Boolean,
                default: true
            },
            couponGroupId: {
                type: ObjectId,
                default: null,
                ref: "couponCode",
            },
            isConsumed: {
                type: Boolean,
                default: false
            },
        },
        {
            timestamps: true
        }
    );
couponGroup.plugin(mongoosePaginate);
module.exports = mongoose.model("couponGroup", couponGroup, "couponGroup");


