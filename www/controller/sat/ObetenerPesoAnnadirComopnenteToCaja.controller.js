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

], function(Controller, JSONModel, ODataModel, Button, Dialog, Text, Input, Label, MessageToast, TextArea) {
	"use strict";
	var StepInputController = Controller.extend("SAT.controller.sat.ObetenerPesoAnnadirComopnenteToCaja", {
		onInit: function() {
			this.byId("page").setModel(sap.ui.getCore().getModel());
			var oModel, aData = [{
				value: sap.ui.getCore().getModel().getProperty("/NuevaCaja/PesoNuevoComponente")
				// ,step: 0.1,
				// min: 0,
				// max: 99999999999999999,
				// displayValuePrecision: 2
			}];
			oModel = new JSONModel({
				modelData: aData
			});
			sap.ui.getCore().getModel().setProperty("/NuevaCaja/modeloPesoStepInput",oModel);

			this.byId("idTable").setModel(sap.ui.getCore().getModel());

		},

		onBeforeRendering: function() {
			var eventBus = sap.ui.getCore()
				.getEventBus();

			// 1. ChannelName, 2. EventName, 3. Function to be executed, 4. Listener
			eventBus.subscribe("MainDetailChannelObtenerPesoNuevoComponente", "onNavigateEventObtenerPesoNuevoComponente", this.onDataReceived, this);

		},

		onDataReceived: function(channel, event, data) {
			this.byId("page").setModel(sap.ui.getCore().getModel());
			},
		timeout: function (ms, promise) {
			return new Promise(function(resolve, reject) {
				setTimeout(function() {
					reject(new Error("timeout"))
				}, ms)
				promise.then(resolve, reject)
			})
		},


		// esta tiene que llamar al doata de updatear peso. Si no da error --> llamar al doata crear y embalar caja. si no da error --> obtener campos nueva caja.
		//  al final cambiar vista: this.byId("button0_trikiToNuevaCaja").fireEvent("press");
		// si alguno da error entonces checkError
		updatePeso: function() {

			var oModelGlobal = sap.ui.getCore()
				.getModel();

			var pesoNuevaCaja = oModelGlobal.oData.NuevaCaja.PesoNuevoComponente;
			var input_user_number = oModelGlobal.oData.UserId;
			// este es el cod nueva caja?   -oModelGlobal.oData.NuevaCaja.UnidadManipulacion-
			var codigoUmp = oModelGlobal.oData.NuevaCaja.NuevoComponente;

			// updatear peso
			//LLamar al primer odata
			var pushData = {};
			var header_xcsrf_token;
			var that = this;
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
			that.timeout(sap.ui.getCore().getModel().getProperty("/timeOutSecs"), fetch(sap.ui.getCore().getModel().oData.Ip)).then(function(response) {

				OData.request({
						requestUri: oModelGlobal.oData.Ip +"/sap/opu/odata/sap/ZQR002_SRV/",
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
							requestUri: oModelGlobal.oData.Ip +"/sap/opu/odata/sap/ZQR002_SRV/ChangeWeightSet?$filter= CodigoQR  eq '" + codigoUmp +"' and  Peso  eq " +pesoNuevaCaja + "",
							method: "Get",

							data: pushData //JSON.stringify(pushData)
						};
						OData.request(request,
							function(data, oEvent) { //Success Callback
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
								var codError = data.results[0].LogNumber;
								var ordenTransporte = data.results[0].OrdenTransporte;
								oModelGlobal.setProperty("/Componente/OrdenTransporte", ordenTransporte);
								if (codError !== "") {
									that.checkError(codError);
								} else {
									//se llama al odata MovLocatSet
									that.callOdataMoverUbicacion(data.results[0].CodigoQR);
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
				//fin llamada primer odata


			}).catch( err => {
				console.log('error');
								var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
				var textStr= oResourceBundle.getText("satErrorConection");
				sap.m.MessageToast.show(textStr);
				sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});

		},
		callOdataMoverUbicacion: function(codQr) {
			var oModelGlobal = sap.ui.getCore()
				.getModel();

			var pushData = {};
			var userId = oModelGlobal.oData.UserId;
			var that = this;
			var header_xcsrf_token;
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
			that.timeout(sap.ui.getCore().getModel().getProperty("/timeOutSecs"), fetch(sap.ui.getCore().getModel().oData.Ip)).then(function(response) {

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
							requestUri: oModelGlobal.oData.Ip + "/sap/opu/odata/sap/ZQR002_SRV/MovLocatSet?$filter=CodigoQR eq '" + codQr + "' and Usuario eq '" + userId + "'",
							method: "Get",

							data: pushData //JSON.stringify(pushData)
						};
						OData.request(request,
							function(data, oEvent) { //Success Callback
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

								var codError = data.results[0].LogNumber;
								if (codError !== "") {
									that.checkError(codError);
								}else{
									that.callOdataCrearCaja(data.results[0].CodigoQR);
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



		},
		callOdataCrearCaja: function(codQr) {
//segnda llamada de odata

			var oModelGlobal = sap.ui.getCore()
				.getModel()
			var that = this;
			var codCaja = oModelGlobal.oData.CajaCompleta.UnidadManipulacion;
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);

			var pushData2 = {};
			var header_xcsrf_token2;
			that.timeout(sap.ui.getCore().getModel().getProperty("/timeOutSecs"), fetch(sap.ui.getCore().getModel().oData.Ip)).then(function(response) {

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
					function (data, response) {
						header_xcsrf_token2 = response.headers['x-csrf-token'];

						var oHeaders = {
							"x-csrf-token": header_xcsrf_token2,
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
							requestUri: oModelGlobal.oData.Ip + "/sap/opu/odata/sap/ZQR002_SRV/CreatePackHuSet?$filter= CodigoQR  eq '" + codQr + "' and CajaEntrada eq '" + codCaja + "'",
							method: "Get",

							data: pushData2 //JSON.stringify(pushData)
						};
						OData.request(request,
							function (data, oEvent) { //Success Callback
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

								var codError = data.results[0].LogNumber;
								var codCaja = data.results[0].CajaEntrada;
								if (codError !== "") {
									that.checkError(codError);
								} else {
									// obtener campos nueva caja
									that.callOdataObtenerDatosCaja(codCaja);
									// fin obtener campos nueva caja

								}

							},
							function (err) {
								//Error Callback:
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

							});
					},
					function (err) {
						//Error Callback:
						sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

					});

				//fin segunda llamada odata

			}).catch( err => {
				console.log('error');
				var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
				var textStr= oResourceBundle.getText("satErrorConection");
				sap.m.MessageToast.show(textStr);
				sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});

		},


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

		callOdataObtenerDatosCaja: function(codCaja) {
			var oModelGlobal = sap.ui.getCore()
				.getModel();
			// post jaime
			var pushData = {
				"UnidadManipulacion": codCaja,
				"Componentes": [{

				}]
			};

			var that = this;
			var header_xcsrf_token;
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
			that.timeout(sap.ui.getCore().getModel().getProperty("/timeOutSecs"), fetch(sap.ui.getCore().getModel().oData.Ip)).then(function(response) {

				OData.request({
						requestUri: oModelGlobal.oData.Ip +"/sap/opu/odata/sap/ZQR002_SRV/",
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
							requestUri: oModelGlobal.oData.Ip +"/sap/opu/odata/sap/ZQR002_SRV/NewBoxHeaderSet", ///RequestSet('100000000505')
							method: "POST",

							data: pushData //JSON.stringify(pushData)
						};
						OData.request(request,
							function(data, oEvent) { //Success Callback
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

								var oModelGlobal = sap.ui.getCore()
									.getModel();

								oModelGlobal.setProperty("/CajaCompleta/Cerrada", data.Cerrada);
								oModelGlobal.setProperty("/CajaCompleta/Kit", data.Kit);
								oModelGlobal.setProperty("/CajaCompleta/Motivo", data.Motivo);
								oModelGlobal.setProperty("/CajaCompleta/Observaciones", data.Observaciones);
								oModelGlobal.setProperty("/CajaCompleta/Pedido", data.Pedido);
								oModelGlobal.setProperty("/CajaCompleta/Pendiente", data.Pendiente);
								oModelGlobal.setProperty("/CajaCompleta/PesoCaja", data.PesoCaja);
								oModelGlobal.setProperty("/CajaCompleta/UnidadManipulacion", data.UnidadManipulacion);
								oModelGlobal.setProperty("/CajaCompleta/KitCompleto", data.KitCompleto);
								oModelGlobal.setProperty("/CajaCompleta/PedidoCompleto", data.PedidoCompleto);
								//jon_19feb
								oModelGlobal.setProperty("/CajaCompleta/numImg", 0);


								var cajaCompleta = oModelGlobal.getProperty("/CajaCompleta");
								var componentes = [];
								for (var componenteActual = 0; componenteActual < data.Componentes.results.length; componenteActual++) {
									componentes.push(data.Componentes.results[componenteActual]);
								}
								oModelGlobal.setProperty("/CajaCompleta",  cajaCompleta);

								oModelGlobal.setProperty("/CajaCompleta/Componentes/results", componentes);



								that.byId("button0_trikiToNuevaCaja")
									.fireEvent("press");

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
		 * Change event handler.
		 * @param {sap.ui.base.Event} oEvent the event
		 */
		onChange: function(oEvent) {

			var oModelGlobal = sap.ui.getCore()
				.getModel();


			var pesoUpdated = oEvent.getParameter("value");
			oModelGlobal.setProperty("/NuevaCaja/PesoNuevoComponente",pesoUpdated );


			var decimals = 2;
			// if(pesoUpdated%1 ===0){
			// 	decimals=0;
			// }
			// this.byId("stepInput").setDisplayValuePrecision = decimals;
			var stepInputModel = this.byId("idTable").getModel();
			// stepInputModel.oData.modelData[0].displayValuePrecision = decimals;
			stepInputModel.oData.modelData[0].value = pesoUpdated;
			this.byId("idTable").setModel(stepInputModel);


			MessageToast.show("Peso de la caja cambiado a '" + pesoUpdated+ "' Kg");
		},
		/**
		 *@memberOf SAT.controller.introducir_peso
		 */
		action: function(oEvent) {
			var that = this;
			var eventBus = sap.ui.getCore()
				.getEventBus();

			var selectedButton = oEvent.mParameters.id.substring(
				oEvent.mParameters.id.lastIndexOf("--button") + 2,
				oEvent.mParameters.id.length
			);
			if (selectedButton === "button0_trikiToNuevaCaja") {
				var oModelGlobal = sap.ui.getCore()
					.getModel();
				oModelGlobal.setProperty("/NuevaCajaCheck", true);
				eventBus.publish("MainDetailChannelNuevaCaja", "onNavigateEventNuevaCaja", sap.ui.getCore()
					.getModel());
			} else if (selectedButton === "button0_triki" || selectedButton === "button0_1551882770028") {
				eventBus.publish("DetailChannelEscanearComponenteToCaja", "NavigateEventEscanearComponenteToCaja", sap.ui.getCore().getModel());
			}
			var actionParameters = JSON.parse(oEvent.getSource()
				.data("wiring")
				.replace(/'/g, "\""));
			var eventType = oEvent.getId();
			var aTargets = actionParameters[eventType].targets || [];
			aTargets.forEach(function(oTarget) {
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
				(oNavigation.keys || [])
					.forEach(function(prop) {
						oParams[prop.name] = encodeURIComponent(JSON.stringify({
							value: oEvent.getSource()
								.getBindingContext(oNavigation.model)
								.getProperty(prop.name),
							type: prop.type
						}));
					});
				if (Object.getOwnPropertyNames(oParams)
					.length !== 0) {
					this.getOwnerComponent()
						.getRouter()
						.navTo(oNavigation.routeName, oParams);
				} else {
					this.getOwnerComponent()
						.getRouter()
						.navTo(oNavigation.routeName);
				}
			}
		}
	});
	return StepInputController;
});
