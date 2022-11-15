var mongoose = require("mongoose"),
  Schema = mongoose.Schema,
  mongoosePaginate = require("mongoose-paginate"),
  ObjectId = Schema.ObjectId,
  contact_us = new Schema(
    {
      name: {
        type: String,
        default: "",
      },
      emailId: {
        type: String,
        default: "",
      },
      subject: {
        type: String,
        default: "",
      },
      description: {
        type: String,
        default: "",
      },
    },
    {
      timestamps: true,
    }
  );
contact_us.plugin(mongoosePaginate);
module.exports = mongoose.model("contact_us", contact_us, "contact_us");