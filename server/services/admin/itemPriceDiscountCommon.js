const db = require("../../dbConnection/dao");
let mongoose = require("mongoose");
function itemPriceDiscountCommon(){}

itemPriceDiscountCommon.prototype.customFilterMethod = async function makeAggregation(
                                        price, discountPercentage, 
                                        ) 
                                   
{

  
    var filterResult = Number(price) - (Number(price) * Number(discountPercentage) / 100) 
      
      return filterResult;
}

module.exports = new itemPriceDiscountCommon();

