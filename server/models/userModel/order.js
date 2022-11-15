var mongoose = require("mongoose"),
    Schema = mongoose.Schema,
    mongoosePaginate = require("mongoose-paginate"),
    ObjectId = Schema.ObjectId,
    order = new Schema(
        {
            orderNo: {
                type: ObjectId,
                default: null,
                ref: "orderEntry"
            },
            custId: {
                type: ObjectId,
                default: null,
                ref: "customer"
            },
            cardId: {
                type: ObjectId,
                default: null,
                ref: "cardDetail"
            },
            tax: {
                type: Number,
                default: 0,
            },
            totalCost: {
                type: Number,
                default: 0,
            },
            shippingCost: {
                type: Number,
                default: 0,
            },
            totalQTY: {
                type: Number,
                default: 0,
            },
            orderDate:{
                type: Date,
              },
              deliveryDate:{
                type: Date,
              },
              deliveryAddressId: {
                type: ObjectId,
                default: null,
                ref: "location"
            },
            orderStatus: {
                type: Number,
                default: 0,///1 means sucess payment.
            },
            paymentStatus: {
                type: Number,
                default: 0,///1 means sucess payment.
            },
        },
        {
            timestamps: true
        }
    );
order.plugin(mongoosePaginate);
module.exports = mongoose.model("order", order, "order");
