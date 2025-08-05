var mongoose = require("mongoose"),
  mongoosePaginate = require("mongoose-paginate"),
  Schema = mongoose.Schema,
  ObjectId = Schema.ObjectId,
  notification = new Schema(
    {
      title: {
        type: String,
      },
      description: {
        type: String,
      },
      readerId: [
        {
          type: String,
          default: null,
        },
      ],
     
      user: [
        {
          journalistId: {
            type: ObjectId,
            default: null,
            ref: "user",
          },
        },
      ],
    
      urlId: { type: String, default: null },
      userType: { type: String, default: null },
      notificationType: { type: String, default: null },
      userId: { type: String, default: null },
      status: {
        type: Number,
        default: 1, // status 1 is Active and 0 is inActive/delete
      },
    },
    {
      timestamps: true,
    }
  );

notification.plugin(mongoosePaginate);
module.exports = mongoose.model("notification", notification, "notification");
