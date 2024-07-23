var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    couponCode = new Schema(
        {
            typeOfCoupon: {//percentage-off,price off
                type: String,
                default: null,
            },
            validation: {//[v1,v3,v4]
                type: ObjectId,
                default: null,
                ref: "couponValidation",
            },
            application: {//[a1,a2]
                type: ObjectId,
                default: null,
                ref: "couponApplicationRule",
            },
            isActive: {//true
                type: Boolean,
                default: true,
            },
            discount: {//20% type wise discount
                type: String,
                default: null,
            },
            description: {//discount order total
                type: String,
                default: null,
            },
           
          
        },
        {
            timestamps: true
        }
    );
couponCode.plugin(mongoosePaginate);
module.exports = mongoose.model("couponCode", couponCode, "couponCode");