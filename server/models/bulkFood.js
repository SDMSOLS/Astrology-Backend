var mongoose = require("mongoose"),///user advance bulk order request data
  mongoosePaginate = require("mongoose-paginate"),
  Schema = mongoose.Schema,
  ObjectId = Schema.ObjectId,
  bulkFood = new Schema(
    {
      userId: {
        type: ObjectId,
        default: null,
        ref: "user",
      },
      // typeOfRestaurant: {
      //   type: String,
      //   default: null,
      // },
      typeOfRestaurant: [
        {
            type: ObjectId,
            defualt: null,
            ref: "restaurant",
        },
    ],
      deliveryDate: {
        type: Date,
      },
      address:  {
        type: String,
        default: null,
      },
      consumerBudget:  {
        type: Number,
        default: 0,
      },
     
      bulkMenuList: [
        {
          name: {
            type: String,
            default: '',
          },
          typeOfFood: {
            type: String,
            default: null,//veg or non veg
          },
          quantity: {
            type: String,
            default: '0',
          }
        },
      ],
      priceBidding: [
        {
          bulkMenuId: {
            type: String,
             default: null
          },
          restaurantId: {
            type: ObjectId,
            default: null,
            ref: "restaurant",
          },
          price: {
            type: String,
            default: '',

          },

        },
      ],
      description: {
        type: String,
        default: null,
      },
      status: {
        type: Number,
        default: 0,
      },

    },
    {
      timestamps: true
    }
  );
bulkFood.plugin(mongoosePaginate);
module.exports = mongoose.model("bulkFood", bulkFood, "bulkFood");


