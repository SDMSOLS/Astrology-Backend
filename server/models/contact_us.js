var mongoose = require("mongoose"),
  Schema = mongoose.Schema,
  mongoosePaginate = require("mongoose-paginate"),
  ObjectId = Schema.ObjectId,
  contact_us = new Schema(
    {
      firstName: {
        type: String,
        default: "",
      },
      lastName: {
        type: String,
        default: "",
      },
      emailId: {
        type: String,
        default: "",
      },
      mobileNumber: {
        type: String,
        default: null,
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