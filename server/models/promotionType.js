var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    promotionType = new Schema(
        {
            flat: {
                type: String,
                default: null,
            },
            percentage: {
                type: String,
                default: null,
            },
        },
        {
            timestamps: true
        }
    );
promotionType.plugin(mongoosePaginate);
module.exports = mongoose.model("promotionType", promotionType, "promotionType");


