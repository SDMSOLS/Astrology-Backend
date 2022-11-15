
var mongoose = require("mongoose");
(mongoosePaginate = require("mongoose-paginate")), (Schema = mongoose.Schema);
ObjectId = Schema.ObjectId;
product = new Schema({

  name: {
    type: String,
    default: null,
  },
  description: {
    type: String,
    default: null,
  },
  categoryId: {
    type: ObjectId,
    default: null,
    ref: "category",
  },
  subCatId: {
    type: ObjectId,
    default: null,
    ref: "subCategory",
  },
  sellerId: {
    type: ObjectId,
    default: null,
    ref: "seller",
  },
  carrierId: {
    type: ObjectId,
    default: null,
    ref: "carrier",
  },
  skuNumber: {
    type: String,
    default: null,
  },
  upcNumber: {
    type: Number,
    default: 0,
  },
  manufacture: {
    type: String,
    default: null,
  },
  contentCategoryId: {
    type: ObjectId,
    default: null,
    ref: "contentDeliveryLocation",
  },
  color: {
    type: String,
    default: null,
  },
  weight: {
    type: Number,
    default: 0,
  },
  maxRetailPrice: {
    type: Number,
    default: 0,
  },
  sellingPrice: {
    type: Number,
    default: 0,
  },
  discountPercent: {
    type: Number,
    default: 0,
  },
  availableUnits: {
    type: Number,
    default: 0,
  },
  inStock: {
    type: Number,
    default: 0,
  },
  rating: {
    type: Number,
    default: 2.5, // 0 for inactive 1 for pending 2 for active
  },
  reviewCount: {
    type: Number,
    default: 0, // 0 for inactive 1 for pending 2 for active
  },
  status: {
    type: Number,
    default: 1, // 0 for inactive 1 for pending 2 for active
  },
  specialOfferPrice: {//need to add.
    type: Number,
    default: 0,
  },

}, {
  timestamps: true
});
product.plugin(mongoosePaginate);
module.exports = mongoose.model("product", product, "product");
