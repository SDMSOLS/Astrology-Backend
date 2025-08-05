var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    numerologyNumbers = new Schema(
        {
            numberName: {
                type: String,
                default: null,
            },
           
            description: {
                type: String,
                default: null,
            },
            value: {
                type: String,
                default: null,
            },
            planet: {
                type: String,
                default: null,
            },
        },
        {
            timestamps: true
        }
    );
numerologyNumbers.plugin(mongoosePaginate);
module.exports = mongoose.model("numerologyNumbers", numerologyNumbers, "numerologyNumbers");