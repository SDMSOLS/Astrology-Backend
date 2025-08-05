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
            quantity: {///price
                type: Number,
                default: 0

            },
      
            description: {
                type: String,
                default: null,
            },
            image: {
                type: String,
                default: null,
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


