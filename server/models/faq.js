var mongoose = require("mongoose"),
  mongoosePaginate = require("mongoose-paginate"),
  Schema = mongoose.Schema,
  ObjectId = Schema.ObjectId,
  Faq = new Schema(
    {
      question: {
        type: String,
      },
      answer: {
        type: String,
      },
      userType: {
        type: String,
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

Faq.plugin(mongoosePaginate);
module.exports = mongoose.model("faq", Faq, "faq");
