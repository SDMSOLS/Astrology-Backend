var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    orderItem = new Schema(
        {
            title: {
                type: String,
                default: null,
            },
            item: {
                type: ObjectId,
                default: null,
                ref: "item",
            },
            price: {///price
                type: String,
                default: null,

            },
            discount: {///price
                type: Number,
                default: 0

            },
            quantity: {///price
                type: Number,
                default: 0

            },
            dicountedPrice: {
                type: String,
                default: null,
            },
            description: {
                type: String,
                default: null,
            },
            image: {
                type: String,
                default: null,
            },
            variation: [
                {
                    type: ObjectId,
                    defualt: null,
                    ref: "itemVariation",
                },
            ],
            addons: {
                type: ObjectId,
                default: null,
                ref: "orderAddon",
            },
            couponCode: {
                type: String,
                default: null,
            },
            isActive: {
                type: Boolean,
                default: true
            },
            
            packaging: {
                type: Number,
                default: 0
            },
        },
        {
            timestamps: true
        }
    );
orderItem.plugin(mongoosePaginate);
module.exports = mongoose.model("orderItem", orderItem, "orderItem");


