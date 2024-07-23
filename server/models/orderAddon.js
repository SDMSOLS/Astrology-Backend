var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    orderAddon = new Schema(
        {
            options: [
                {
                  type: ObjectId,
                  defualt: null,
                  ref: "orderOption",
                },
              ],
            title: {
                type: String,
                default: null,
            },
            description: {
                type: String,
                default: null,
            },
            quantityMinimum: {
                type: Number,
                default: 0,
            },
            quantityMaximum: {
                type: Number,
                default: 0,
            },
        },
        {
            timestamps: true
        }
    );
    orderAddon.plugin(mongoosePaginate);
module.exports = mongoose.model("orderAddon", orderAddon, "orderAddon");


