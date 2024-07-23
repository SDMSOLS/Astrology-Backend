var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    type = new Schema(
        {
            voucher: {
                type: String,
                default: null,
            },
            discount: {
                type: String,
                default: null,
            },
            sale: {
                type: String,
                default: null,
            },
        },
        {
            timestamps: true
        }
    );
type.plugin(mongoosePaginate);
module.exports = mongoose.model("type", type, "type");


