var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    Nakhyatra = new Schema(
        {
          
            title: {
                type: String,
                default: null,
            },
            description: {
                type: String,
                default: "",
              },
             
              uploadImages: {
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
    Nakhyatra.plugin(mongoosePaginate);
module.exports = mongoose.model("Nakhyatra", Nakhyatra, "Nakhyatra");


