var mongoose = require("mongoose"),
  mongoosePaginate = require("mongoose-paginate"),
  Schema = mongoose.Schema,
  ObjectId = Schema.ObjectId,
  eBook = new Schema(
    {

      title: {
        type: String,
        default: "",
      },
      price: {
        type: Number,
        default: 0,
      },
      description: {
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
      timestamps: true
    }
  );
eBook.plugin(mongoosePaginate);
module.exports = mongoose.model("eBook", eBook, "eBook");


