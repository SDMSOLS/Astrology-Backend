const mongoose = require('mongoose')
Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    carrier = new Schema({
          name: {
            type: String,
            default: null,
          },
          description: {
            type: String,
            default: null,
          },
          carrierImage: [
            {
              Image: {
                type: String,
              },
              filename: {
                type: String,
              },
            },
          ],
          phone: {
            type: Number,
            default: null,
          },
          phoneCode: {
            type: String,
            default: null,
          },
          mobile: {
            type: Number,
            default: null,
          },
          email: {
            type: String,
            default: null,
          },
          country: {},
          state: {},
          city: {},
          line1: {
            type: String,
            default: null,
          },
          line2: {
            type: String,
            default: null,
          }
    }, {
        timestamps: true
    })
module.exports = mongoose.model('carrier', carrier, 'carrier');