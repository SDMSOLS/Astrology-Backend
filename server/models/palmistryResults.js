var mongoose = require("mongoose"),
  mongoosePaginate = require("mongoose-paginate"),
  Schema = mongoose.Schema,
  ObjectId = Schema.ObjectId,
  palmistryResults = new Schema(
    {
      userId: {
        type: ObjectId,
        default: null,
        ref: "user",
      },
      leftHandResults: {
        type: String,
        default: null,
      },
      rightHandResults: {
        type: String,
        default: "",
      },

      leftHandPicture: {
        type: String,
        default: null,///1.
      },
      rightHandPicture: {
        type: String,
        default: null,///1.
      },

      status: {
        type: Number,
        default: 0
      },
    },
    {
      timestamps: true
    }
  );
palmistryResults.plugin(mongoosePaginate);
module.exports = mongoose.model("palmistryResults", palmistryResults, "palmistryResults");


