sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/odata/v2/ODataModel",
	"sap/m/Button",
	"sap/m/Dialog",
	"sap/m/Text",
	"sap/m/Input",
	"sap/m/Label",
	"sap/m/MessageToast",
	"sap/m/TextArea"

], function (Controller, JSONModel, ODataModel, Button, Dialog, Text, Input, Label, MessageToast, TextArea) {
	"use strict";
	return Controller.extend("Expediciones.controller.PesoValvula", {

		/**
		 * Called when a controller is instantiated and its View controls (if available) are already created.
		 * Can be used to modify the View before it is displayed, to bind event handlers and do other one-time initialization.
		 * @memberOf Expediciones.view.PesoValvula
		 */
		onInit: function () {
			this.byId("page").setModel(sap.ui.getCore().getModel());
		},


		checkError: function (codError) {
			var oModelGlobal = sap.ui.getCore().getModel();
			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var errorServer = oResourceBundle.getText("error_connection_server");
			var confirm = oResourceBundle.getText("images_confirm");
			var list_box_user = oResourceBundle.getText("list_box_user");

			var stringMostrar = "";
			var pushData = {};
			var header_xcsrf_token;
			var that = this;
			//INICIO LLAMADA ODATA
			var url = sap.ui.getCore().getModel().oData.Ip;
               
            this.timeout(5000, fetch(url)).then(function(response) {
			  // process response
			//}).catch(function(error) {
			  // might be a timeout error
			//})
              
			//this.comprobarConexion(url, 0, 1000).then( image => {
			    console.log('Conexión con server SAP establecida.');
			OData.request({
					requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZCAUTILITIES_SRV/",
					method: "GET",
					user: sap.ui.getCore().getModel().oData.SapUser,
					password: sap.ui.getCore().getModel().oData.SapPassword,
					headers: {
						"X-Requested-With": "XMLHttpRequest",
						"Content-Type": "application/xml; appication/json",
						"DataServiceVersion": "2.0",
						"X-CSRF-Token": "Fetch",
						"sap-client": sap.ui.getCore().getModel().oData.client
					}
				},
				function (data, response) {
					header_xcsrf_token = response.headers['x-csrf-token'];

					var oHeaders = {
						"x-csrf-token": header_xcsrf_token,
						'Accept': 'application/json'
					};
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
					var request = {
						headers: {
							"X-Requested-With": "XMLHttpRequest",
							"Accept": "application/json",
							"Content-Type": "application/json",
							"DataServiceVersion": "2.0",
							"sap-language" : sap.ui.getCore().getConfiguration().getLanguage(),
							"sap-client": sap.ui.getCore().getModel().oData.client
						},
						requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZCAUTILITIES_SRV/GetLogErrorSet?$filter=LogNumber eq '" + codError +
							"'",
						method: "GET",

						data: pushData //JSON.stringify(pushData)
					};
					OData.request(request,
						function (data, oEvent) { //Success Callback
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							var codError = data.results[0].LogNumber;
							if (data.results[0] !== undefined) {
								stringMostrar = data.results[0].Mensaje;
							} else if (codError === "") {
								stringMostrar = list_box_user;
							}
							var dialog = new Dialog({
								title: confirm,
								type: "Message",
								content: new Text({
									text: stringMostrar
								}),

								endButton: new Button({
									text: "Ok",
									press: function () {
										dialog.close();
									}
								}),
								afterClose: function () {
									dialog.destroy();
								}
							});
							dialog.open();
						},
						function (err) {
							//Error Callback:
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
						});
				},
				function (err) {
					//Error Callback:
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
				})}).catch( err => {
			    console.log('error');
			    sap.m.MessageToast.show(errorServer);
			    sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});
		},

		//Se empieza por esta función. El peso del componente ya me lo debería de traer el oData, 
		//comprobamos que es correcto y 

		onBeforeRendering: function () {

			var eventBus = sap.ui.getCore()
				.getEventBus();
			eventBus.subscribe("pasoANuevaCaja", "eventoPasoANuevaCaja", this.onDataReceived, this);
			this.onDataReceived();

		},

		onDataReceived: function (channel, event, data) {



			var that = this;

			//this.getView().byId("input_pesoValvula").setValue(0.00);

			if (sap.ui.getCore().getModel().oData.NuevaCaja) {

				//Meter aqui código que se ejecuta cuando venimos desde escanerInterior sin pasar por nuevaCaja.
				// Cuando en la pantalla Nueva Caja tras meter el primer peso hay que hacer un reload IMPORTANTE PARA QUE SE PIENSE QUE VENIMOS DE LISTACAJAS.

			} else {

				var ump = sap.ui.getCore().getModel().oData.PropiedadesCaja.Ump;
				var peso = sap.ui.getCore().getModel().oData.PropiedadesCaja.Peso;

			}

			var value = parseFloat(sap.ui.getCore().getModel().oData.pesoUmpInteriorNueva);

			// var value = 0.00;

			//Comento la parte de abajo porque a fecha 11/02/2020 hemos quedado que ponemos siempre el peso que venga del oData2.


			// if ( sap.ui.getCore().getModel().getProperty("/pesoACero") ===  false){
			// 	if(sap.ui.getCore().getModel().oData.pesoUmpInteriorNueva !== undefined){
			// 		var value = sap.ui.getCore().getModel().oData.pesoUmpInteriorNueva;
			// 	}
			// }



			var oModel, aData = [{
				value: value,
				// step: 0.1,
				// min: 0,
				// max: 99999999999999999,
				// displayValuePrecision: 2
			}];
			oModel = new JSONModel({
				modelData: aData
			});

			sap.ui.getCore().getModel().setProperty("/PropiedadesCaja/Peso", sap.ui.getCore().getModel().oData.pesoUmpInteriorNueva);
			sap.ui.getCore().getModel().setProperty("/PesoActualizado/Peso", sap.ui.getCore().getModel().oData.pesoUmpInteriorNueva);


			that.byId("idTable").setModel(oModel);
			// that.getView().setModel(oModel);
			// MessageToast.show("Peso de la caja  '" + codigoQR + ": " + pesoCajaSap + "' Kg");

		},

		/**
		 * Change event handler.
		 * @param {sap.ui.base.Event} oEvent the event
		 */
		onChange: function (oEvent) {

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var info_weight_change = oResourceBundle.getText("info_weight_change");

			sap.ui.getCore().getModel().setProperty("/PesoActualizado/Peso", oEvent.getParameter("value"));

			MessageToast.show(info_weight_change + " '" + oEvent.getParameter("value") + "'");

		},

		timeout: function (ms, promise) {
		  return new Promise(function(resolve, reject) {
			setTimeout(function() {
			  reject(new Error("timeout"))
			}, ms)
			promise.then(resolve, reject)
		  })
		},

		//Esta función guarda el nuevo peso del elemento en SAP vía el oData de actulizar peso..
		publicarNuevoPeso: function (oEvent) {
			var that = this;
			// jon bilbao 05/12/2019 cuando el peso que se mete es entero (35kg) petaba al split por "."
			var peso = sap.ui.getCore().getModel().oData.PesoActualizado.Peso;
			var longitudDecimal =  0;
			var pesoString = peso.toString();

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var errorServer = oResourceBundle.getText("error_connection_server");

			if(pesoString.split(".")[1]){

				longitudDecimal = pesoString.split(".")[1].length;


			}else {
				pesoString = pesoString + ".00";
			}

			if(longitudDecimal < 2){

				peso =  pesoString.split(".")[0].concat(".").concat(  pesoString.split(".")[1].concat("00")) ;
			}else if( longitudDecimal < 3){
				peso =  pesoString.split(".")[0].concat(".").concat(pesoString.split(".")[1].concat("0")  );
			}


			var ump = sap.ui.getCore()
				.getModel().oData.umpInteriorNueva;
			var userId = sap.ui.getCore().getModel().oData.UserId;
			var pushData = {};
			var header_xcsrf_token;
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
			//INICIO LLAMADA ODATA
			var url = sap.ui.getCore().getModel().oData.Ip;
               
            this.timeout(5000, fetch(url)).then(function(response) {
			  // process response
			//}).catch(function(error) {
			  // might be a timeout error
			//})
              
			//this.comprobarConexion(url, 0, 1000).then( image => {
			    console.log('Conexión con server SAP establecida.');
			OData.request({
					// cambiar el link por el que haga falta. la parte inicial del link que este en el diseño tecnico (word)
					requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD3UpdPesoUMpSet",
					// des aqui no cambiar
					method: "GET",
					user: sap.ui.getCore().getModel().oData.SapUser,
					password: sap.ui.getCore().getModel().oData.SapPassword,
					headers: {
						"X-Requested-With": "XMLHttpRequest",
						"Content-Type": "application/xml; appication/json",
						"DataServiceVersion": "2.0",
						"X-CSRF-Token": "Fetch",
						"sap-client": sap.ui.getCore().getModel().oData.client
					}
				},
				function (data, response) {
					header_xcsrf_token = response.headers['x-csrf-token'];

					var oHeaders = {
						"x-csrf-token": header_xcsrf_token,
						'Accept': 'application/json'
					};

					var request = {
						headers: {
							"X-Requested-With": "XMLHttpRequest",
							"Accept": "application/json",
							"Content-Type": "application/json",
							"DataServiceVersion": "2.0",
							"sap-client": sap.ui.getCore().getModel().oData.client

						}, // hasta aqui no cambiar

						// Link + filtros (se ilcuyen en el link))
						requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD3UpdPesoUMpSet?$format=json&$filter=Ump eq '" + ump + "' and Peso eq " + pesoString +
							//" and Usuario eq '" + userId + "
							" &$format=json",
						// method: GET or POST
						method: "GET",
						//  pushData es un vector que se incializa arriba y es donde ha que meter los campos de entrada en el caso de que se haga un POST

					};
					OData.request(request,
						function (data, oEvent) { //Success Callback
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							// Los datos que te devuelve el oData estan en data.results[0].
							// por ejemplo: data.results[0].LogNumber o data.results[0].Mensaje 
							// Y aqui se escribe la logica que se tiene que hacer cuando se reciban los datos
							// normalmente es gardar es dato en el modelo y cambiar de vista. O puede ser mostrar esta info por pantalla. O ...etc

							sap.ui.getCore().getModel().setProperty("/PesoActualizado/Peso", peso);
							sap.ui.getCore().getModel().setProperty("/PesoActualizado/Ump", ump);
							sap.ui.getCore().getModel().setProperty("/PesoActualizado/Usuario", userId);

							if (data.results[0].Lognumber !== "") {
								that.checkError(data.results[0].Lognumber);
							}

							that.byId("button_goValvulasDePeso").fireEvent("press");
							//that.actualizarCaja();

						},
						function (err) {
							//Error Callback:
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
						});
				},
				function (err) {
					//Error Callback:
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
				})}).catch( err => {
			    console.log('error');
			    sap.m.MessageToast.show(errorServer);
			    sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});
			//FIN LLAMADA ODATA
		},

		comprobarVueltaDePeso: function (oEvent) {

			//if (sap.ui.getCore().getModel().oData.DesdeLista) {

				this.byId("button_goValvulasDePeso").fireEvent("press");

			//} else {
			//	this.byId("button_ElegirCaja").fireEvent("press");
			//}

		},

		action: function (oEvent) {
			var that = this;
			var eventBus = sap.ui.getCore()
				.getEventBus();

			sap.ui.getCore().getModel().setProperty("/volverA", "nuevaValvula");

			if (oEvent !== undefined) {
				var eventBus = sap.ui.getCore().getEventBus();

				if (oEvent.mParameters.id.indexOf("button_goValvulasDePeso") !== -1) {

					eventBus.publish("aValvula", "eventAValvula", sap.ui.getCore()
						.getModel());

				} else if (oEvent.mParameters.id.indexOf("button_ElegirCaja") !== -1) {

					eventBus.publish("MainDetailChannel", "onNavigateEvent", sap.ui.getCore()
						.getModel());

				}
			}

			var actionParameters = JSON.parse(oEvent.getSource().data("wiring").replace(/'/g, "\""));
			var eventType = oEvent.getId();
			var aTargets = actionParameters[eventType].targets || [];
			aTargets.forEach(function (oTarget) {
				var oControl = that.byId(oTarget.id);
				if (oControl) {
					var oParams = {};
					for (var prop in oTarget.parameters) {
						oParams[prop] = oEvent.getParameter(oTarget.parameters[prop]);
					}
					oControl[oTarget.action](oParams);
				}
			});
			var oNavigation = actionParameters[eventType].navigation;
			if (oNavigation) {
				var oParams = {};
				(oNavigation.keys || []).forEach(function (prop) {
					oParams[prop.name] = encodeURIComponent(JSON.stringify({
						value: oEvent.getSource().getBindingContext(oNavigation.model).getProperty(prop.name),
						type: prop.type
					}));
				});
				if (Object.getOwnPropertyNames(oParams).length !== 0) {
					this.getOwnerComponent().getRouter().navTo(oNavigation.routeName, oParams);
				} else {
					this.getOwnerComponent().getRouter().navTo(oNavigation.routeName);
				}
			}
		}
	});
});
