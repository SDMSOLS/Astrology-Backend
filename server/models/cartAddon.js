var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    cartAddon = new Schema(
        {
            options: {
                type: ObjectId,
                default: null,
                ref: "option",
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
                default: 0,
            },
            quantityMaximum: {
                type: Number,
                default: 0,
            },
          
        },
        {
            timestamps: true
        }
    );
cartAddon.plugin(mongoosePaginate);
module.exports = mongoose.model("cartAddon", cartAddon, "cartAddon");


