var mongoose = require("mongoose"),
  Schema = mongoose.Schema,
  mongoosePaginate = require("mongoose-paginate"),
  ObjectId = Schema.ObjectId,
  banner = new Schema(
    {
      title: {
        type: String,
        default: "",
      },
      date: {
        type: String,
        default: null,
      },
      profilePicture: {
        type: String,
        default: null,///1.
      },
      status: {
        type: Number,
        default: 1, // status 1 is Active and 0 is inActive/delete
      },
    },
    {
      timestamps: true,
    }
  );
banner.plugin(mongoosePaginate);
module.exports = mongoose.model("banner", banner, "banner");