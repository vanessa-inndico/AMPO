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
	return Controller.extend("SAT.controller.sat.AjustesSat", {
		/**
		 * Antes de cargar la vista se llama al metodo scan para que se incie el scaner.
		 */
		onInit: function () {
			var oModel = new sap.ui.model.json.JSONModel("localService/ajustes.json");
			this.getView().byId("SelectIdiomas").setModel(oModel);
			this.onDataReceived();
			this.byId("page").setModel(sap.ui.getCore().getModel());

		},
		/**
		 *  En funcion del evento, esto es de que view venga, se llama a un metodo u a otro. Se ejecuta antes de renderizar la view actual
		 */
		onBeforeRendering: function () {
			var eventBus = sap.ui.getCore().getEventBus();
			// 1. ChannelName, 2. EventName, 3. Function to be executed, 4. Listener
			eventBus.subscribe("canalAjustesSat", "navegarAjustesSat", this.onDataReceived, this);
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			this.getView().byId("SelectIdiomas").setSelectedKey(sap.ui.getCore().getModel().getProperty("/Language"));


		},
		/**
		 *  Carga los datos en la vista
		 */
		onDataReceived: function (channel, event, data) {
			var userId = sap.ui.getCore().getModel().getProperty("/UserId" );
			this.getView().byId("input_user_number").setValue(userId);
			this.getView().byId("SelectIdiomas").setSelectedKey(sap.ui.getCore().getModel().getProperty("/Language"));

		},
		/**
		 *  gestion del timetiout para las llamadas a odatas. El tiempo de espera se mete como primer parametro y es en milisegundos
		 */
		timeout: function (ms, promise) {
			return new Promise(function(resolve, reject) {
				setTimeout(function() {
					reject(new Error("timeout"))
				}, ms)
				promise.then(resolve, reject)
			})
		},

		/**
		 *  Change lenguage
		 */
		lenguageChange: function (oEve) {
			var selectedLengauge = this.getView().byId("SelectIdiomas").getSelectedKey();
			sap.ui.getCore().getModel().setProperty("/Language", selectedLengauge);
			sap.ui.getCore().getConfiguration().setLanguage(selectedLengauge);
		},

		/**
		 *  Llama al odata "ZQR002_SRV/QrIdUserSet" y se comprueban ciertos requisitos respecto al usuario
		 */
		comprobarUsuario: function (oEve) {
			var that = this;

			var oModelGlobal = sap.ui.getCore().getModel();

			var input_user_number = this.byId("input_user_number")
				.getValue();
			var selectedLengauge = this.getView().byId("SelectIdiomas").getSelectedKey();
			sap.ui.getCore().getModel().setProperty("/Language", selectedLengauge);

			if ( input_user_number !== ""){


				var pushData = {};
				var header_xcsrf_token;

				that.timeout(sap.ui.getCore().getModel().getProperty("/timeOutSecs"), fetch(sap.ui.getCore().getModel().oData.Ip)).then(function(response) {
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);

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

							OData.request(request,function(data, oEvent) {

									sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

									// this.popUpInfoRecibida(oMODELO.oData.modelData.LogNumber);
									var codError = data.results[0].LogNumber;
									if (codError !== "") {
										that.checkError(codError);
									} else {
										// var oModelGlobal = sap.ui.getCore()
										// 	.getModel();
										sap.ui.getCore().getModel().setProperty("/UserId", input_user_number);
										var oModelGlobal = sap.ui.getCore().getModel();
										var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
										var userCorrectoStr= oResourceBundle.getText("sat_Datos_Componente_usuarioCorrecto");
										var dialog = new Dialog({
											title: "Información",
											type: "Message",
											content: new Text({
												text: userCorrectoStr + input_user_number + "."
											}),

											endButton: new Button({
												text: "Ok",
												press: function() {
													dialog.close();
													that.getView().byId("button_okAjustes").fireEvent("press");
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

						});
				}).catch( err => {
					console.log('error');
									var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
				var textStr= oResourceBundle.getText("satErrorConection");
				sap.m.MessageToast.show(textStr);
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
				});


			} else {
				sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
				var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
				var userIncorrectoStr= oResourceBundle.getText("sat_AjustesSat_usuariIncorrecto");
				var dialog = new Dialog({
					title: "Error",
					type: "Message",
					content: new Text({
						text: userIncorrectoStr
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
		/**
		 *  Vuelve a la view previa si se dispone de conexiona  internet
		 */
		goBack: function(oEvent) {
			var that = this;
			var urlFetch =sap.ui.getCore().getModel().getProperty("/Ip") + "/sap/opu/odata/sap/ZCAUTILITIES_SRV" ;
			this.timeout(sap.ui.getCore().getModel().getProperty("/timeOutSecs"), fetch(urlFetch)).then(function(response) {

				that.byId("button_okAjustes_triki").fireEvent("press");

			}).catch( err => {
				console.log('error');
				// var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
				// var titleStr= oResourceBundle.getText("sharepointErrorConection");
				const message = 'Error: ' + err
				sap.m.MessageToast.show(message);
				sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});

		},
		/**
		 *  si un odata devuelve codError  se consulta con sap (ZCAUTILITIES_SRV/GetLogErrorSet) cúal es el mensaje del error y se muestra por pantalla como po-up
		 */
		checkError: function(codError) {
			var oModelGlobal = sap.ui.getCore()
				.getModel();

			var stringMostrar = "";
			var pushData = {};
			var header_xcsrf_token;
			var that = this;
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
			that.timeout(sap.ui.getCore().getModel().getProperty("/timeOutSecs"), fetch(sap.ui.getCore().getModel().oData.Ip)).then(function(response) {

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

					});
			}).catch( err => {
				console.log('error');
								var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
				var textStr= oResourceBundle.getText("satErrorConection");
				sap.m.MessageToast.show(textStr);
				sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});


		},
		/**
		 *  Routing  method
		 */
		action: function (oEvent) {
			var that = this;

			var selectedButton = oEvent.mParameters.id.substring(
				oEvent.mParameters.id.lastIndexOf("--button") + 2,
				oEvent.mParameters.id.length
			);

			if(selectedButton ==="button_okAjustes_triki") {
				var eventBus = sap.ui.getCore().getEventBus();
				eventBus.publish("vueltaDeAjustes", "volverDesdeAjustes", sap.ui.getCore().getModel("usuario"));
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
