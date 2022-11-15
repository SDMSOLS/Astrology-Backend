var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    customer = new Schema(
        {
            userId: {
                type: ObjectId,
                default: null,
                ref: "user",
            },
            isMember: {
                type: Number,
                default: 0,
            },
            membershipExpDt: {
                type: Date,
                default: null,
            },
        },
        {
            timestamps: true,
        }
    );

customer.plugin(mongoosePaginate);
module.exports = mongoose.model("customer", customer, "customer");
//module.exports  = mongoose.model('session', session, 'session');