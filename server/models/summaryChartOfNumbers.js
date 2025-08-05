var mongoose = require('mongoose'),
    mongoosePaginate = require('mongoose-paginate'),
    Schema = mongoose.Schema,
    ObjectId = Schema.ObjectId,
    summaryChartOfNumbers = new Schema({

        numberValue: {
            type: String,
            default: null,///1.
        },
        planet: {
            type: String,
            default: null,///1.
        },
      personality: {
            type: String,
            default: null,///1.
        },
        finance: {
            type: String,
            default: null,///1.
        },
        healthProblem: {
            type: String,
            default: null,///1.
        },
        importantYear: {
            type: String,
            default: null,///1.
        },
        fortunateColours: {
            type: String,
            default: null,///1.
        },
        fortunateDays: {
            type: String,
            default: null,///1.
        },
        fortunateDirection: {
            type: String,
            default: null,///1.
        },
        description: {
            type: String,
            default: null,///1.
        },
        
    },{
        timestamps:true
    })

    summaryChartOfNumbers.plugin(mongoosePaginate);
module.exports = mongoose.model('summaryChartOfNumbers', summaryChartOfNumbers, 'summaryChartOfNumbers');