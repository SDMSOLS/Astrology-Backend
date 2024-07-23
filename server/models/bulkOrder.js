var mongoose = require("mongoose"),//////same location multipule order assign
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    bulkOrder = new Schema(
        {
            restaurant: {
                type: ObjectId,
                defualt: null,
                ref: "restaurant",
            },
            deliveryAddress: {
                type: ObjectId,
                default: null,
                ref: "address",
            },
            riderId: {
                type: ObjectId,
                defualt: null,
                ref: "rider",
            },
            orderLocationList: [
                {

                    orderId: {
                        type: ObjectId,
                        defualt: null,
                        ref: "order",
                    },
                    status: {},


                },
            ],
            delivered: {
                type: Number,
                default:0
            }
        },
       
        {
            timestamps: true
        }
    );
bulkOrder.plugin(mongoosePaginate);
module.exports = mongoose.model("bulkOrder", bulkOrder, "bulkOrder");


