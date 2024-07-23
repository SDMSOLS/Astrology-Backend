var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    deliveryZone = new Schema(
        {
            deliveryZoneName: {
                type: String,
                default: null,
            },
            deliveryZoneLatiLong: [
               
              ],
            zoneIsActive: {//true
                type: String,
                default: null,
            },  
            deliveryZoneFiles: {
                type: String,
                default: null,
            },  
        },
        {
            timestamps: true
        }
    );
deliveryZone.plugin(mongoosePaginate);
module.exports = mongoose.model("deliveryZone", deliveryZone, "deliveryZone");