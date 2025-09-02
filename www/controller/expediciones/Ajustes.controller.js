sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/Fragment",
	"sap/ui/model/odata/v2/ODataModel",
	"sap/ui/Device",
	"sap/m/Button",
	"sap/m/Dialog",
	"sap/m/Text",
	"sap/viz/ui5/api/env/Format",
	"sap/m/Input",
	"sap/m/Label",
	"sap/m/MessageToast",
	"sap/m/TextArea"
], function (Controller, JSONModel, Fragment, ODataModel, Device, Button, Dialog, Text, Format, Input, Label, MessageToast, TextArea) {
	"use strict";
	return Controller.extend("Expediciones.controller.Ajustes", {
		/**
		 * Called when a controller is instantiated and its View controls (if available) are already created.
		 * Can be used to modify the View before it is displayed, to bind event handlers and do other one-time initialization.
		 * @memberOf qrampo_final.view.Ajustes
		 */
		onInit: function () {

			this.byId("page").setModel(sap.ui.getCore().getModel());
			var oModel = new sap.ui.model.json.JSONModel("localService/ajustes.json");
			this.getView().byId("SelectIdiomas").setModel(oModel);
			this.getView().byId("SelectIdiomas").setSelectedKey(sap.ui.getCore().getModel().oData.Language);
			//this.getView().byId("SelectMaquina").setModel(oModel);
		},

		onBeforeRendering: function () {

			var eventBus = sap.ui.getCore().getEventBus();

			// 1. ChannelName, 2. EventName, 3. Function to be executed, 4. Listener
			eventBus.subscribe("canalAjustes", "navegarAjustes", this.onDataReceived, this);

			this.onDataReceived("canalAjustes", "navegarAjustes", sap.ui.getCore().getModel());
		},

		onDataReceived: function (channel, event, data) {

			var oModel = sap.ui.getCore().getModel();
			oModel.setData(data.oData);
			this.getView().setModel(sap.ui.getCore().getModel());
			this.getView().byId("input_user_number").setValue(sap.ui.getCore().getModel().oData.UserId);
			this.getView().byId("SelectIdiomas").setSelectedKey(sap.ui.getCore().getModel().oData.Language);
		},

		//Funcion languageChnge para alidar traducciones
		lenguageChange: function (oEve) {
			var selectedLengauge = this.getView().byId("SelectIdiomas").getSelectedKey();
			sap.ui.getCore().getModel().setProperty("/Language", selectedLengauge);
			sap.ui.getCore().getConfiguration().setLanguage(selectedLengauge);
		},

		/**
		 *@memberOf qrampo_final.controller.Ajustes
		 */
		action: function (oEvent) {
			var that = this;

			sap.ui.getCore().getModel().setProperty("/usuario", this.getView().byId("input_user_number").getValue());

			var eventBus = sap.ui.getCore().getEventBus();
			eventBus.publish("vueltaDeAjustes", "volverDesdeAjustes", sap.ui.getCore().getModel());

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
		},
		timeout: function (ms, promise) {
		  return new Promise(function(resolve, reject) {
			setTimeout(function() {
			  reject(new Error("timeout"))
			}, ms)
			promise.then(resolve, reject)
		  })
		},
		//queda pensiente recoger el usuario. Si por defecto es el 7 no hacemos nada. 
		//Habrá que inicializar en el modelo usuario con la varible "7", pero si el tío cambia el valor en Ajustes se modifica esta propiedad.
		//TOD
		comprobarUsuario: function (oEve) {
			var that = this;

			var oModelGlobal = sap.ui.getCore().getModel();

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var errorServer = oResourceBundle.getText("error_connection_server");
			var dialogCorrectUser = oResourceBundle.getText("settings_correct_user");
			var error_user_empty = oResourceBundle.getText("sat_AjustesSat_usuariIncorrecto");

			var input_user_number = this.byId("input_user_number")
				.getValue();
			
			if ( input_user_number !== ""){


			var pushData = {};
			var header_xcsrf_token;
			var that = this;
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
					requestUri: oModelGlobal.oData.Ip + "/sap/opu/odata/sap/ZQR002_SRV/",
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
				function(data, response) {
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

						},
						requestUri: oModelGlobal.oData.Ip + "/sap/opu/odata/sap/ZQR002_SRV/QrIdUserSet?$filter=Usuario eq '" + input_user_number + "'",
						method: "Get",

						data: pushData //JSON.stringify(pushData)
					};
					OData.request(request,
						function(data, oEvent) {
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			
						// this.popUpInfoRecibida(oMODELO.oData.modelData.LogNumber);
						var codError = data.results[0].LogNumber;
						if (codError !== "") {
							that.checkError(codError);
						} else {
							// var oModelGlobal = sap.ui.getCore()
							// 	.getModel();
							 sap.ui.getCore().getModel().setProperty("/UserId", input_user_number);

							 var dialog = new Dialog({
								title: "Info:",
								type: "Message",
								content: new Text({
									text: dialogCorrectUser + ": " + input_user_number
								}),

								endButton: new Button({
									text: "Ok",
									press: function() {
										dialog.close();
										that.getView().byId("okAjustes").fireEvent("press");
									}
								}),
								afterClose: function() {
									dialog.destroy();
								}
							});
							dialog.open();

							//sap.m.MessageToast.show("Usuario correcto, se guardarán los cambios con el nº socio" + input_user_number);
							
							}
						},
						function(err) {
							//Error Callback:
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
						});
				},
				function(err) {
					//Error Callback:
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
				})}).catch( err => {
			    console.log('error');
			    sap.m.MessageToast.show(errorServer);
			    sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});
			//FIN LLAMADA ODATA

			} else { 
				
				var dialog = new Dialog({
								title: "Error",
								type: "Message",
								content: new Text({
									text: error_user_empty
								}),

								endButton: new Button({
									text: "Ok",
									press: function() {
										dialog.close();


									}
								}),
								afterClose: function() {
									dialog.destroy();
								}
							});
							dialog.open();
				}

		},

		checkError: function(codError) {
			var oModelGlobal = sap.ui.getCore()
				.getModel();


			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var errorServer = oResourceBundle.getText("error_connection_server");

			var stringMostrar = "";
			var pushData = {};
			var header_xcsrf_token;
			var that = this;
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
					requestUri: oModelGlobal.oData.Ip + "/sap/opu/odata/sap/ZCAUTILITIES_SRV/",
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
				function(data, response) {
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
							"sap-language" : sap.ui.getCore().getConfiguration().getLanguage(),
						    "sap-client": sap.ui.getCore().getModel().oData.client
						},
						requestUri: oModelGlobal.oData.Ip + "/sap/opu/odata/sap/ZCAUTILITIES_SRV/GetLogErrorSet?$filter=LogNumber  eq '" + codError + "'",
						method: "Get",

						data: pushData //JSON.stringify(pushData)
					};
					OData.request(request,
						function(data, oEvent) { //Success Callback
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

							var codError = data.results[0].LogNumber;
							if (data.results[0] !== undefined) {
								stringMostrar = data.results[0].Mensaje;
							}
							var dialog = new Dialog({
								title: "Error",
								type: "Message",
								content: new Text({
									text: stringMostrar
								}),

								endButton: new Button({
									text: "Ok",
									press: function() {
										dialog.close();
									}
								}),
								afterClose: function() {
									dialog.destroy();
								}
							});
							dialog.open();
						},
						function(err) {
							//Error Callback:
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

						});
				},
				function(err) {
					//Error Callback:
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

				})}).catch( err => {
			    console.log('error');
			    sap.m.MessageToast.show(errorServer);
			    sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});
			//FIN LLAMADA ODATA
		}

	});
});
