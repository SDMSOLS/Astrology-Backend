var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    polygon = new Schema(
        {
            coordinates: {
                type: String,
                default: null,
            },
        },
        {
            timestamps: true
        }
    );
polygon.plugin(mongoosePaginate);
module.exports = mongoose.model("polygon", polygon, "polygon");


