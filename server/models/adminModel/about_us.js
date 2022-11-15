var mongoose = require("mongoose");
(mongoosePaginate = require("mongoose-paginate")), (Schema = mongoose.Schema);
ObjectId = Schema.ObjectId;
about_us = new Schema(
  {
    // categoryId: {
    //     type: ObjectId,
    //     default: null,
    //     ref: "category",
    // },

    description: {
      type: String,
      default: null,
    },
    aboutImage: [
      {
        Image: {
          type: String,
        },
        filename: {
          type: String,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);
about_us.plugin(mongoosePaginate);
module.exports = mongoose.model("about_us", about_us, "about_us");