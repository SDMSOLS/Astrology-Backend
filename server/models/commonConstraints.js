var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    commonConstraints = new Schema(
        {
            couponId: {
                type: ObjectId,
                default: null,
                ref: "vouchers",
            },
            deviceType: {
                type: String,
                default: null,
            },
            validFrom: {
                type: String,
                default: null,
            },
            validUntil: {
                type: String,
                default: null, //Public Type
            },
            maxUses: {
                type: Number,
                default: 0
            },
            maxUsesUser: {
                type: Number,
                default: 0
            },
            totalUsage: {
                type: Number,
                default: 0
            },
        },
        {
            timestamps: true
        }
    );
commonConstraints.plugin(mongoosePaginate);
module.exports = mongoose.model("commonConstraints", commonConstraints, "commonConstraints");


