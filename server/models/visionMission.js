var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    visionMission = new Schema(
        {
          
            title: {
                type: String,
                default: null,
            },
            description: {
                type: String,
                default: "",
              },
              type: {
                type: String,
                default: null,///1.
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
    visionMission.plugin(mongoosePaginate);
module.exports = mongoose.model("visionMission", visionMission, "visionMission");


