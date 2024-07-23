const db = require("../../dbConnection/dao");
let mongoose = require("mongoose");
var nodemailer = require("nodemailer");
const sendResponse = require("../../helpers/responseHandler");


function commonEmail() { }

commonEmail.prototype.customFilterMethod = async function makeAggregation(
  name, emailId,mobileNumber, subject, description
) {
 
  var mailer = nodemailer.createTransport({
    service: "gmail",//mailDbData.typeCode,
    auth: {
      user: "deeprekha@sdmsols.xyz",//mailDbData.emailId,
      pass: "ojagjtazklzxggza"//encryptDecrypt.decrypt(mailDbData.password),
    },
  });
  var email = {
    // from: "info@5wh.com",
    from: "Twamashrita Support<" + "deeprekha@sdmsols.xyz"/* mailDbData.emailId */ + ">",
    to: emailId,
    subject: "Campaign Audit",
    text: "Twamashrita Campaign",
    html:
      "Dear " +
      name +
      ",<br><br>" +
      subject +
      "<br><br>" +mobileNumber+"<br><br>"+ description + "<br><br>" +
      "Thanks and Regards,<br>Twamashrita Food.",
  };
  mailer.sendMail(email, function (err) {
    if (err) {
      sendResponse.to_user(
        res,
        400,
        err,
        "incorrect email."
      );
      return;
    } else {
      console.log(res);
      sendResponse.to_user(
        res,
        200,
        null,
        "Successfully",
        null
      );
      
    }
  });
  // var filterResult = await db.beneficiary.aggregate(arrAgg).append(aggregationPipeline).facet(facetData)

  // return filterResult;
}
commonEmail.prototype.sendCommonEmails = async function sendEmailTemplates(subjectLine, receiverName, emailHeadLine, bodyHtml,
  toEmailAddr,  urlText, urlLink, ccAddr, 
  bccAddr, fromEmailAddr="info@5wh.com", displayBlock="none",
  )
{
try {

var mailDbData = await db.mediaBazarRules.findOne({
typeCode: "gmail",
status: 1,
});

var mailerNewsLetter = nodemailer.createTransport({
service: mailDbData.typeCode,
auth: {
user: mailDbData.emailId,
pass: encryptDecrypt.decrypt(mailDbData.password)
},
});
var sendParams = {
name: receiverName,
headLine: emailHeadLine,
url: urlLink,
urlText: urlText,
blockDisplay: displayBlock,
content: bodyHtml
}
ejs.renderFile(__dirname + "/sendEmailTemplates.ejs", sendParams, function (err, data) {
if (err) {
console.log(err);
} else {
var mainOptions;
if(ccAddr && !bccAddr){
mainOptions = {
from: "5wh Support<" + mailDbData.emailId + ">",
to: toEmailAddr,
cc: ccAddr,

subject: subjectLine,
html: data
};
}
else if(bccAddr && !ccAddr){
mainOptions = {
from: "5wh Support<" + mailDbData.emailId + ">",
to: toEmailAddr,
bcc: bccAddr,
subject: subjectLine,
html: data
};
}
else if(ccAddr && bccAddr){
mainOptions = {
from: "5wh Support<" + mailDbData.emailId + ">",
to: toEmailAddr,
cc: ccAddr,
bcc: bccAddr,
subject: subjectLine,
html: data
};
}
else{
mainOptions = {
from: "5wh Support<" + mailDbData.emailId + ">",
to: toEmailAddr,
subject: subjectLine,
html: data
};
}
//console.log("html data ======================>", mainOptions);

mailerNewsLetter.sendMail(mainOptions, function (err, info) {
if (err) {
res.json({
msg: 'fail'
})
} else {
res.json({
msg: 'success'
})
}
});
}
/* sendResponse.to_user(
res,
200,
null,
"Newsletter templates",
null
); */
});
} catch (error) {
console.log(error.message);
}                                          

}
module.exports = new commonEmail();
// module.exports = new commonEmail();

