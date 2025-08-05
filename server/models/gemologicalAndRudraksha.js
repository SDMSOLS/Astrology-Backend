var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    gemologicalAndRudraksha = new Schema(
        {
            category: {
                type: String,
                default: null,
            },
            title: {
                type: String,
                default: null,
            },
            price: {
                type: String,
                default: null,
            },
            description: {
                type: String,
                default: "",
              },
             
              profilePicture: {
                type: String,
                default: null,///1.
              },
            isActive: {
                type: Boolean,
                default: true
            }
        },
        {
            timestamps: true
        }
    );
    gemologicalAndRudraksha.plugin(mongoosePaginate);
module.exports = mongoose.model("gemologicalAndRudraksha", gemologicalAndRudraksha, "gemologicalAndRudraksha");


