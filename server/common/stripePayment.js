require ("dotenv").config();
const stripe_key = process.env.STRIPE_KEY
const stripe = require("stripe")(stripe_key);

function Stripe() { }

Stripe.prototype.paymentIntent = async function createPaymentIntent(amount, currency, description) {
    try {
        let fee = Math.round(amount) * 100;
        
        const paymentIntents = await stripe.paymentIntents.create({
            payment_method_types: ['card'],
            amount: fee,
            currency: currency,
            description: description
        });
        var clientData = {
            ClientSecret: paymentIntents.client_secret,
            PaymentId: paymentIntents.id,
        }
        return clientData;        
    } catch (error) {
        console.log(error);
        //sendResponse.to_user(res, 400, error, "Something went wrong");
    }
}

Stripe.prototype.getPaymentIntent = async function retrievePaymentIntent(transactionId){
   // console.log(stripe_key);
    var paymentIntent = await stripe.paymentIntents.retrieve(
        transactionId,
          {
            expand: ['charges.data.balance_transaction'],
          }
        );

    return paymentIntent; 
}

Stripe.prototype.refund = async function refundPayment(paymentIntentId, amount){
    try {
        const refund = await stripe.refunds.create({
            payment_intent: paymentIntentId,
            //amount: amount
          });
    
          return refund;
    } catch (error) {
        console.log(error);
    }
}

module.exports = new Stripe();