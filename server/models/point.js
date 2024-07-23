var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    point = new Schema(
        {
            coordinates: {
               
            },
        },
        {
            timestamps: true
        }
    );
point.plugin(mongoosePaginate);
module.exports = mongoose.model("point", point, "point");


