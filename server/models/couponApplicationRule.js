var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    couponApplicationRule = new Schema(
        {
            
            rule: {
                type: String,
                default: null,
            },//For restaurant
            value: {
                type: String,
                default: null,
            },//Belly Delight

        },
        {
            timestamps: true
        }
    );
    couponApplicationRule.plugin(mongoosePaginate);
module.exports = mongoose.model("couponApplicationRule", couponApplicationRule, "couponApplicationRule");


