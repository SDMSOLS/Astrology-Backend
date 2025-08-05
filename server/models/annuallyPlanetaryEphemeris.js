
var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    annuallyPlanetaryEphemeris = new Schema(
        {
          
            title: {
                type: String,
                default: null,
            },
            year: {
                type: Number,
                default: "",
            },
            description: {
                type: String,
                default: "",
              },
             
              uploadImages: {
                type: String,
                default: null,///1.
              },
            isActive: {
                type: Boolean,
                default: true
            }
        },
        {
            timestamps: true
        }
    );
    annuallyPlanetaryEphemeris.plugin(mongoosePaginate);
module.exports = mongoose.model("annuallyPlanetaryEphemeris", annuallyPlanetaryEphemeris, "annuallyPlanetaryEphemeris");


