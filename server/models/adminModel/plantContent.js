
var mongoose = require("mongoose");
(mongoosePaginate = require("mongoose-paginate")), (Schema = mongoose.Schema);
ObjectId = Schema.ObjectId;
    plantContent = new Schema({
      headLine: {
        type: String,
        default: null,
    },
    categoryId: {
      type: ObjectId,
      default: null,
      ref: "ayurvedicCategory",
  },
    description: {
        type: String,
        default: null,
    },
    // photo: {
    //     type: String,
    //     default: null,
    // },
    photo: [
        {
          Image: {
            type: String,
          },
          filename: {
            type: String,
          },
        },
      ],
    viewShow: {
        type: Number,
        default: 0, // count should be inscrese.
    },
  benefits: {
    type: String,
    default: null,
},
precautions: {
  type: String,
  default: null,
},
recommendedDosage: {
type: String,
default: null,
},
howToUse: {
type: String,
default: null,
},
faqs: {
type: String,
default: null,
},
references: {
type: String,
default: null,
},
deletedStatus: {
type: Number,
default: 0, // 1 archive content .it should be delete.
},
}, {
        timestamps: true
    });
plantContent.plugin(mongoosePaginate);
module.exports = mongoose.model("plantContent", plantContent, "plantContent");