var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    weekDays = new Schema(
        {
            monDay: {
                type: Boolean,
                default: false,
            },
            tuesDay: {
                type: Boolean,
                default: false,
            },
            wednesDay: {
                type: Boolean,
                default: false,
            },
            thursDay: {
                type: Boolean,
                default: false,
            },
            friday: {
                type: Boolean,
                default: false,
            },
            saturDay: {
                type: Boolean,
                default: false,
            },
            sunDay: {
                type: Boolean,
                default: false,
            },
        },
        {
            timestamps: true
        }
    );
weekDays.plugin(mongoosePaginate);
module.exports = mongoose.model("weekDays", weekDays, "weekDays");


