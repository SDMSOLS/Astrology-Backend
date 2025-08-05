var mongoose = require("mongoose"),
  mongoosePaginate = require("mongoose-paginate"),
  Schema = mongoose.Schema,
  ObjectId = Schema.ObjectId,
  blogs = new Schema(
    {

      title: {
        type: String,
        default: "",
      },
      serviceType: {
        type: ObjectId,
        default: null,
        refPath: "consultantService",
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
blogs.plugin(mongoosePaginate);
module.exports = mongoose.model("blogs", blogs, "blogs");


