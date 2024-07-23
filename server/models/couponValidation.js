var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    couponValidation = new Schema(
        {
            rule: {
                type: String,
                default: null,
            },//For restaurant
            option: {
                type: String,
                default: null,
            },//For restaurant
            operator: {
                type: String,
                default: null,
            },//Belly Delight

        },
        {
            timestamps: true
        }
    );
    couponValidation.plugin(mongoosePaginate);
module.exports = mongoose.model("couponValidation", couponValidation, "couponValidation");


