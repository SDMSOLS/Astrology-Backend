var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    numerologyAlphabet = new Schema(
        {
            alphabetName: {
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
numerologyAlphabet.plugin(mongoosePaginate);
module.exports = mongoose.model("numerologyAlphabet", numerologyAlphabet, "numerologyAlphabet");