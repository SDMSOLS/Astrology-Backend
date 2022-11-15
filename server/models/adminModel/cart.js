
var mongoose = require("mongoose");
(mongoosePaginate = require("mongoose-paginate")), (Schema = mongoose.Schema);
ObjectId = Schema.ObjectId;
    cart = new Schema({
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      },
      products: [
        {
          productId: Number,
          quantity: Number,
          name: String,
          maxRetailPrice: Number,
          sellingPrice: Number,
          specialOfferPrice: Number
        }
      ],
      active: {
        type: Boolean,
        default: true
      },
      modifiedOn: {
        type: Date,
        default: Date.now
      }
    }, {
        timestamps: true
    });
    cart.plugin(mongoosePaginate);
module.exports = mongoose.model("cart", cart, "cart");
