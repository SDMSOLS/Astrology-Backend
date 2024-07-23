var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    orderOption = new Schema(
        {
            title: {
                type: String,
                default: null,
            },
            description: {
                type: String,
                default: null,
            },
            price: {
                type: String,
                default: null,
            },
            type: {
                type: String,
                default: null,
            },
            isAvailable: {
                type: Boolean,
                default: false
            },
           
        },
        {
            timestamps: true
        }
    );
orderOption.plugin(mongoosePaginate);
module.exports = mongoose.model("orderOption", orderOption, "orderOption");


