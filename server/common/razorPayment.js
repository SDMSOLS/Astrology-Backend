let razorpayInstance = require("../helpers/razorpay");

function RazorPay() { }

RazorPay.prototype.getAllPayments = async function getAllPayments(options){
    try {
        var allPayments = await razorpayInstance.instance.payments.all({
            from: '2022-07-10',
            to: '2022-07-13'
        }/* , (error, response) => {
            if(error) {
                console.log(error.message);
            }
            else{
                return response;
            }
        } */
        );
        return allPayments;
    } catch (error) {
        console.log(error);
        //sendResponse.to_user(res, 400, error, "Something went wrong");
    }
}

RazorPay.prototype.createOrder = async function createOrder(options){
    try {
        var newOrder = await razorpayInstance.instance.orders.create(options);
        
        return newOrder;
    } catch (error) {
        console.log(error);
        //sendResponse.to_user(res, 400, error, "Something went wrong");
    }
}

RazorPay.prototype.createOrderWithTransfer = async function createTransfer(options){
    try {
        
        var newOrderWithTransfer = await razorpayInstance.instance.orders.create(options);
        return newOrderWithTransfer;
    } catch (error) {
        console.log(error);
    }
}

RazorPay.prototype.createRefund = async function createRefund(paymentId, options){
    try {
       var refund = await razorpayInstance.instance.payments.refund(paymentId, options);
       return refund;
    } catch (error) {
        console.log(error)
    }
}

module.exports = new RazorPay();