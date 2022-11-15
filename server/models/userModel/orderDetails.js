var mongoose = require("mongoose"),
    Schema = mongoose.Schema,
    mongoosePaginate = require("mongoose-paginate"),
    ObjectId = Schema.ObjectId,
    orderDetails = new Schema(
        {
            userId: {
                type: ObjectId,
                default: null,
                ref: "user"
            },
            totalQTY: {
                type: Number,
                default: 0,
            },
            totalCost: {
                type: Number,
                default: 0,
            },
            address: {
                type: String,
                default: null,
            },
            delivered: {
                type: Boolean,
                default: true,
            },
            paymentSucess: {
                type: Number,
                default: 0,///1 means sucess payment.
            },
            items: [
                {
                    productId: {
                        type: ObjectId,
                        default: null,
                        ref: "product",
                    },
                    qty: {
                        type: Number,
                        default: 0,
                    },
                    maxRetailPrice: {
                        type: Number,
                        default: 0,
                    },
                      sellingPrice: {
                        type: Number,
                        default: 0,
                    },
                    specialOfferPrice: {//discount price
                      type: Number,
                      default: 0,
                  },
                    name: {
                        type: String,
                        default: null,
                    },
                },
            ],
        },
        {
            timestamps: true
        }
    );
orderDetails.plugin(mongoosePaginate);
module.exports = mongoose.model("orderDetails", orderDetails, "orderDetails");
