var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    zone = new Schema(
        {
            title: {
                type: String,
                default: null,
            },
            description: {
                type: String,
                default: null,
            },
            location: {
                type: ObjectId,
                default: null,
                ref: "polygon",
            },

        },
        {
            timestamps: true
        }
    );
zone.plugin(mongoosePaginate);
module.exports = mongoose.model("zone", zone, "zone");


