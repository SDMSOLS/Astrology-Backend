var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    itemVariation = new Schema(
        {
            title: {
                type: String,
                default: 'regular',
            },
            // price: {
            //     type: String,
            //     default: null,
            // },
            varientOption: [
                {
                  optionName: {
                    type: String,
                    default: 'regular',
                  },
                  price: {
                    type: Number,
                    default: 0,
                  },
                 
              }
              ],

            addons: {
                type: ObjectId,
                default: null,
                ref: "addon",
            },
            isDefault: {
                type: String,
                default: 'regular',
              },
          
        },
        {
            timestamps: true
        }
    );
itemVariation.plugin(mongoosePaginate);
module.exports = mongoose.model("itemVariation", itemVariation, "itemVariation");


