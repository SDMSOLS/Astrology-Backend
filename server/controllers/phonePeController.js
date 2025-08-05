const sendResponse = require("../helpers/responseHandler");

var crypto = require('crypto');
// const sdk = require('api')('@phonepe-docs/v1#199b5kmnlcno4ot5');
var sha256 = require('js-sha256');
const axios = require('axios');

module.exports = {


    callback: async (req, res) => {
        try {
            sendResponse.to_user(
                res,
                200,
                null,
                'Get Sucessfully.'
            );

        } catch (error) {
            console.log(error);
            sendResponse.to_user(res, 400, error, error.message);
        }
    },
    acceptPaymentAxios: async (req, res) => {
        try {

            var payload = {
                "merchantId": "M1MFCJHFSVWQ",//"TWAMASHRITAUAT",
                "merchantTransactionId": "OD" + Date.now(),
                "merchantUserId": "Cust_345621",
                "amount": req.body.amount,//20000,
                // "redirectUrl": "https://twamashrita.com/phonePe/MessageInfo",
                "redirectUrl": "http://localhost:4200/phonePe/MessageInfo",
                "redirectMode": "GET",
                // "callbackUrl": "https://twamashrita.com/api/user/callback",
                "callbackUrl": "http://localhost:8094/user/callback",
                "mobileNumber": "9437231714",
                "paymentInstrument": {
                    "type": "PAY_PAGE"
                }
            }

            var encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64')
            var shaEncode = sha256(encodedPayload + '/pg/v1/pay' + 'b06f8b3b-a6bb-475a-8693-409c7036bcbd') + '###1';
            console.log(shaEncode);

            const options = {
                method: 'POST',
                url: 'https://api.phonepe.com/apis/hermes/pg/v1/pay',
                //'https://api-preprod.phonepe.com/apis/merchant-simulator/pg/v1/pay',
                headers: {
                    accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-VERIFY': shaEncode
                },
                data: {
                    request: encodedPayload
                }
            };

            axios
                .request(options)
                .then(function (response) {
                    console.log(response.data);
                    sendResponse.to_user(
                        res,
                        200,
                        null,
                        response.data,
                        "PhonePe Payment Axios Integration"
                    );
                })
                .catch(function (error) {
                    console.error(error);
                });
        } catch (error) {
            console.log(error);
            sendResponse.to_user(res, 400, error, error.message);
        }
    },
    acceptMemberShipPaymentAxios: async (req, res) => {
        try {

            var payload = {
                "merchantId": "M1MFCJHFSVWQ",//"TWAMASHRITAUAT",
                "merchantTransactionId": "OD" + Date.now(),
                "merchantUserId": "Cust_345621",
                "amount": req.body.amount,//20000,
                // "redirectUrl": "https://twamashrita.com/phonePe/BulkPayment",
                "redirectUrl": "http://localhost:4200/phonePe/BulkPayment",
                "redirectMode": "GET",
                // "callbackUrl": "https://twamashrita.com/api/user/callback",
                "callbackUrl": "http://localhost:8094/user/callback",
                "mobileNumber": "9437231714",
                "paymentInstrument": {
                    "type": "PAY_PAGE"
                }
            }

            var encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64')
            var shaEncode = sha256(encodedPayload + '/pg/v1/pay' + 'b06f8b3b-a6bb-475a-8693-409c7036bcbd') + '###1';
            console.log(shaEncode);

            const options = {
                method: 'POST',
                url: 'https://api.phonepe.com/apis/hermes/pg/v1/pay',
                //'https://api-preprod.phonepe.com/apis/merchant-simulator/pg/v1/pay',
                headers: {
                    accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-VERIFY': shaEncode
                },
                data: {
                    request: encodedPayload
                }
            };

            axios
                .request(options)
                .then(function (response) {
                    console.log(response.data);
                    sendResponse.to_user(
                        res,
                        200,
                        null,
                        response.data,
                        "PhonePe Payment Axios Integration"
                    );
                })
                .catch(function (error) {
                    console.error(error);
                });
        } catch (error) {
            console.log(error);
            sendResponse.to_user(res, 400, error, error.message);
        }
    },
    paymentStatus: async (req, res) => {
        try {
            var merchantTransactionId = req.body.merchantTransactionId;
            //var transactionId = req.body.transactionId;
            var merchantId = "M1MFCJHFSVWQ"

            var shaEncode = sha256(`/pg/v1/status/${merchantId}/${merchantTransactionId}` + 'b06f8b3b-a6bb-475a-8693-409c7036bcbd') + '###1';

            const options = {
                method: 'GET',
                url: `https://api.phonepe.com/apis/hermes/pg/v1/status/${merchantId}/${merchantTransactionId}`,
                headers: {
                    accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-VERIFY': shaEncode,
                    'X-MERCHANT-ID': merchantId
                }
            };

            axios
                .request(options)
                .then(function (response) {
                    console.log(response.data);
                    sendResponse.to_user(
                        res,
                        200,
                        null,
                        response.data,
                        "PhonePe Payment Axios Integration"
                    );
                })
                .catch(function (error) {
                    console.error(error);
                });

        } catch (error) {
            console.log(error);
            sendResponse.to_user(res, 400, error, error.message);
        }
    },

    ///valid or not upi id api  b06f8b3b-a6bb-475a-8693-409c7036bcbd

    checkUpiValidOrNotStatus: (req, res) => {
        try {
            var upiId = req.body.upiId;//7325945643@ybl
            var merchantId = 'M1MFCJHFSVWQ';
            var saltKey = 'b06f8b3b-a6bb-475a-8693-409c7036bcbd';
            var shaEncode = sha256(`/v3/vpa/${merchantId}/${upiId}/validate${saltKey}`) + "###1";
            const options = {
                method: 'GET',
                url: `https://mercury-t2.phonepe.com/v3/vpa/${merchantId}/${upiId}/validate`,
                headers: {
                    accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-VERIFY': shaEncode//'5024dbd7ef52a84b5db63431b9ce34fa055deadca08a16a8480c0649da1cee16###1'
                }
            };
            axios
                .request(options)
                .then(function (response) {
                    console.log(response.data);
                    sendResponse.to_user(
                        res,
                        200,
                        null,
                        response.data,
                        "Valid UPI"
                    );
                })
                .catch(function (error) {
                    console.error(error);
                    sendResponse.to_user(res, 400, error, error.message);
                });
        } catch (error) {
            sendResponse.to_user(res, 400, error, error.message);
        }
    },
    submitRefundMoneyRequest: (req, res) => {
        try {

            // var payload = {
            //     "merchantId": "M1MFCJHFSVWQ",
            //     "transactionId": "OD1697006435800",
            //     "providerReferenceId": "T2310111210578241571020",
            //     "originalTransactionId": "T2310111210578241571020",
            //     "merchantOrderId": "OD1697006435833",
            //     "merchantTransactionId ": "REFtMz-OD1697006435833",
            //     "message": "Refund Success",
            //     "amount": 200,
            //     "callbackUrl": "https://twamashrita.com/api/user/callback"
            // }
            var payload = {
                "merchantId": "M1MFCJHFSVWQ",
                "originalTransactionId": "OD1697010077024",
                "merchantTransactionId": "T2310111311564090568084",
                "amount": 180,
                "callbackUrl": "https://twamashrita.com/api/user/callback"
            }

            var saltKey = 'b06f8b3b-a6bb-475a-8693-409c7036bcbd';

            var encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64')

            var shaEncode = sha256(encodedPayload + "/pg/v1/refund" + saltKey) + "###1";
            console.log(encodedPayload);
            console.log(shaEncode);
            const options = {
                
                method: 'POST',
                url: 'https://api.phonepe.com/apis/hermes/pg/v1/refund',
                headers: {
                    accept: 'application/json',
                    'Content-type': 'application/json',
                    'X-VERIFY': shaEncode,
                },
               
                data: {
                    request: encodedPayload
                }
            };

            axios
                .request(options)
                .then(function (response) {
                    console.log(response.data);
                    sendResponse.to_user(
                        res,
                        200,
                        null,
                        response.data,
                        "Refunded"
                    );
                })
                .catch(function (error) {
                    console.error(error);
                    sendResponse.to_user(res, 400, error, error.message);
                });
        } catch (error) {
            console.log(error);
            sendResponse.to_user(res, 400, error, error.message);
        }
    }
}