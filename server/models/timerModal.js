var mongoose = require("mongoose"),
    mongoosePaginate = require("mongoose-paginate"),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    timerModal = new Schema(
        {
            finalTimer: {
                type: Date,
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
timerModal.plugin(mongoosePaginate);
module.exports = mongoose.model("timerModal", timerModal, "timerModal");


