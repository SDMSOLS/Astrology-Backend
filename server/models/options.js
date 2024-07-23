var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    options = new Schema(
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
                type: Number,
                default: 0,
            },
        },
        {
            timestamps: true
        }
    );
options.plugin(mongoosePaginate);
module.exports = mongoose.model("options", options, "options");


