var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    addon = new Schema(
        {
            options: {
                type: ObjectId,
                default: null,
                ref: "options",
            },
            title: {
                type: String,
                default: null,
            },
            description: {
                type: String,
                default: null,
            },
            quantityMinimum: {
                type: Number,
                default: 0
            },
            quantityMaximum: {
                type: Number,
                default: 0
            },
        },
        {
            timestamps: true
        }
    );
addon.plugin(mongoosePaginate);
module.exports = mongoose.model("addon", addon, "addon");


