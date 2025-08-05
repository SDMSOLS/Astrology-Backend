var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    appointment = new Schema(
        {
            name: {
                type: String,
                default: null,
            },
           
            email: {
                type: String,
                default: null,
            },
            phone: {
                type: String,
                default: null,
            },
            dob: {
                type: String,
                default: null,
            },
            placeOfBirth: {
                type: String,
                default: null,
            },
            country: {},
            state: {},
            city: {},
            placeOfBirth: {
                type: String,
                default: null,
            },
            language: {
                type: String,
                default: null,
            },
            presentAddress: {
                type: String,
                default: null,
            },
            appointmentDate: {
                type: String,
                default: null,
            },
            appointmentTime: {
                type: String,
                default: null,
            },
            describeYourPurpose: {
                type: String,
                default: null,
            },
            status: {
                type: Number,
                default: 0, 
              }
        },
        {
            timestamps: true
        }
    );
appointment.plugin(mongoosePaginate);
module.exports = mongoose.model("appointment", appointment, "appointment");