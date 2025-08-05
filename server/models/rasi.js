var mongoose = require("mongoose"),
  mongoosePaginate = require("mongoose-paginate"),
  Schema = mongoose.Schema,
  ObjectId = Schema.ObjectId,
  rasi = new Schema(
    {

      title: {
        type: String,
        default: "",
      },
      fromDate: {
        type: String,
        default: null,
      },
      toDate: {
        type: String,
        default: null,
      },
      description: {
        type: String,
        default: null,
      },
      nakhyatraId: [
        {
          type: ObjectId,
          default: null,
          ref: "Nakhyatra",
        },
      ],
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
      timestamps: true
    }
  );
rasi.plugin(mongoosePaginate);
module.exports = mongoose.model("rasi", rasi, "rasi");


