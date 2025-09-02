const https = require('https');
const fs = require('fs');

const bodyParser = require("body-parser");

var host = "0.0.0.0";
const port = 8080;

var path    = require('path');
var pemFile = path.resolve(__dirname, 'wildcardidomcom.pem');

const options = {
    key: fs.readFileSync('joncert.txt'),
    cert: fs.readFileSync('joncert.pem'),
    ca: fs.readFileSync('wildcardidomcom.pem'),
    passphrase : '1234'
};


//process.env['NODE_TLS_REJECT_UNAUTHORIZED'] = 0	

https.createServer(options, function (req, res) {
  
  const headers = {
 	 "Access-Control-Allow-Origin": "*",
 	 "Access-Control-Allow-Methods": "POST, GET",
 	 "Access-Control-Max-Age": 2592000, // 30 days
 	 /** add other headers too */
	};
  
  res.setHeader('Access-Control-Allow-Origin' , '*');  
  res.writeHead(200, headers);  

  

  var request = require('request');
  if (req.method === 'POST' || req.method === 'OPTIONS') {
    let body = '';
    req.on('data', chunk => {
        body += chunk.toString(); // convert Buffer to string
    });
    req.on('end', () => {
        console.log(body);
	
	var options = {
  		'method': 'GET',
  		'url': "https://api2.successfactors.eu/odata/v2/Photo(photoType=3, userId='" + body + "')?$select=photo&$format=json",
  		'headers': {
    		'Authorization': "Basic QVBJVVNFUkBpZG9tc2F1OjFEME1wUjBEdA==",
    		'Content-Type': "application/json"
	}
  };
  
  request(options, function (error, response) {
	  if (error) throw new Error(error);
	  if(!error){
		  //Código que se ejecuta si no hay error.
		  //Primero se parsea la respuesta para poder tratarla como un objeto JSON.
		  var jsonBody = JSON.parse(response.body);
		  console.log(jsonBody);
		  res.end(JSON.stringify(jsonBody));
	  }
  });
        //res.end('ok');
    });
}
 
  
}).listen(port, host, function() {
  console.log('Running success factors picture API on sapdev.idom.com:8080');
});