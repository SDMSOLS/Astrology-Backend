var mongoose = require("mongoose"),
  mongoosePaginate = require("mongoose-paginate"),
  Schema = mongoose.Schema,
  ObjectId = Schema.ObjectId,
  plantRules = new Schema(
    {
      status: {
        type: Number,
        default: 1, // status 1 is Active and 0 is inActive/delete
      },
      typeCode: {
        type: String,
        default: null,
      },
      value: {
        type: Number,
        default: 0,
      },
      Unit: {
        type: String,
        default: '', 
      },
      comment: {
        type: String,
        default: null,  
      },
      emailId: {
        type: String,
        default: null, 
    },
    password: {
      type: String,
      default: null, 
   },
    },
    {
      timestamps: true,
    }
  );

  plantRules.plugin(mongoosePaginate);
module.exports = mongoose.model(
  "plantRules",
  plantRules,
  "plantRules"
);
