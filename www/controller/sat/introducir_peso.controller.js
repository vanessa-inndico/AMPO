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
	var StepInputController = Controller.extend("SAT.controller.sat.introducir_peso", {
		onInit: function() {
			// this.onDataReceived();
			this.byId("page").setModel(sap.ui.getCore().getModel());

			// var decimals = 2;
			// if(pesoNuevaCaja%1 ===0){
			// 	decimals=0;
			// }
			var oModel, aData = [{
				value: sap.ui.getCore().getModel().getProperty("/NuevaCaja/PesoNuevaCaja")
				// ,step: 0.1,
				// min: 0,
				// max: 99999999999,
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
			eventBus.subscribe("DetailChannelIntroducirPeso", "NavigateEventIntroducirPeso", this.onDataReceived, this);

		},

		onDataReceived: function(channel, event, data) {
			this.byId("page").setModel(sap.ui.getCore().getModel());


		},
		// esta tiene que llamar al doata de updatear peso. Si no da error --> llamar al doata crear y embalar caja. si no da error --> obtener campos nueva caja.
		//  al final cambiar vista: this.byId("button0_trikiToNuevaCaja").fireEvent("press");
		// si alguno da error entonces checkError

		updatePeso: function(oEvent) {
			var b = oEvent.getSource();
			b.setEnabled(false);
			var that = this;
			// b.setBusy(true);
			sap.ui.getCore().getModel().setProperty("/callingOdataBooleanEvent", b);

			sap.ui.getCore().getModel().setProperty("/callingOdataBoolean", true);
			if(sap.ui.getCore().getModel().getProperty("/callingOdataBoolean")){
				sap.ui.getCore().getModel().setProperty("/callingOdataBoolean", false);
				//code before the pause
				setTimeout(function(){
					//do what you need here
					that.updatePesoAfter(oEvent);

				}, 3000);
				sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);

			}

			// b.setBusy(false);
		},
		timeout: function (ms, promise) {
			return new Promise(function(resolve, reject) {
				setTimeout(function() {
					reject(new Error("timeout"))
				}, ms)
				promise.then(resolve, reject)
			})
		},

		updatePesoAfter: function(oEvent) {
			var oModelGlobal = sap.ui.getCore().getModel();
			var pesoNuevaCaja = oModelGlobal.oData.NuevaCaja.PesoNuevaCaja;
			var codigoUmp = oModelGlobal.oData.NuevaCaja.UMpNuevaCaja;
		 
			console.log("[updatePesoAfter] Peso ingresado:", pesoNuevaCaja);
			console.log("[updatePesoAfter] Código UMp:", codigoUmp);
		 
			// updatear peso
			// Llamar al primer odata
			var pushData = {};
			var header_xcsrf_token;
			var that = this;
		 
			that.timeout(sap.ui.getCore().getModel().getProperty("/timeOutSecs"), fetch(sap.ui.getCore().getModel().oData.Ip)).then(function(response) {
		 
				var requestUriToken = oModelGlobal.oData.Ip + "/sap/opu/odata/sap/ZQR002_SRV/";
				console.log("[updatePesoAfter] Obtener CSRF Token - URL:", requestUriToken);
		 
				OData.request({
						requestUri: requestUriToken,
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
						console.log("data:", data);
						console.log("[updatePesoAfter] CSRF Token recibido:", header_xcsrf_token);
		 
						var updateUri = oModelGlobal.oData.Ip + "/sap/opu/odata/sap/ZQR002_SRV/ChangeWeightSet?$filter= CodigoQR  eq '" + codigoUmp + "' and  Peso  eq " + pesoNuevaCaja + "";
						console.log("[updatePesoAfter] URL de ChangeWeightSet:", updateUri);
		 
						var request = {
							headers: {
								"X-Requested-With": "XMLHttpRequest",
								"Accept": "application/json",
								"Content-Type": "application/json",
								"DataServiceVersion": "2.0",
								"sap-client": sap.ui.getCore().getModel().oData.client
							},
							requestUri: updateUri,
							method: "Get",
							data: pushData // JSON.stringify(pushData)
						};
		 
						console.log("[updatePesoAfter] Request completo:", request);
		 
						OData.request(request,
							function(data, oEvent) {
								console.log("[updatePesoAfter] Respuesta OK de ChangeWeightSet:", data);
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
								var codError = data.results[0].LogNumber;
								if (codError !== "") {
									console.warn("[updatePesoAfter] Se recibió LogNumber de error:", codError);
									that.checkError(codError);
								} else {
									console.log("[updatePesoAfter] Sin errores, llamando a callOdataMoverUbicacion...");
									that.callOdataMoverUbicacion(data.results[0].CodigoQR);
								}
							},
							function(err) {
								console.error("[updatePesoAfter] Error al llamar ChangeWeightSet:", err);
								sap.ui.getCore().getModel().setProperty("/callingOdataBoolean", true);
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							});
					},
					function(err) {
						console.error("[updatePesoAfter] Error al obtener token:", err);
						sap.ui.getCore().getModel().setProperty("/callingOdataBoolean", true);
						sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
					});
		 
			}).catch(err => {
				console.error("[updatePesoAfter] Error en fetch inicial:", err);
				var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
				var textStr = oResourceBundle.getText("satErrorConection");
				sap.m.MessageToast.show(textStr);
				sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});
		},
		 
		callOdataMoverUbicacion: function(codQr) {
			var oModelGlobal = sap.ui.getCore()
				.getModel();

			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);

			var pushData = {};
			var userId = oModelGlobal.oData.UserId;
			var that = this;
			var header_xcsrf_token;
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
									that.checkError(codError, codQr);
								}else{
									that.callOdataCrearCaja(data.results[0].CodigoQR);


								}

							},
							function(err) {
								//Error Callback:
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
								sap.ui.getCore().getModel().setProperty("/callingOdataBoolean", true);

							});

					},
					function(err) {
						//Error Callback:
						sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
						sap.ui.getCore().getModel().setProperty("/callingOdataBoolean", true);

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
			// crear y embalar caja
			//segnda llamada de odata
			var pushData2 = {};
			var header_xcsrf_token2;

			var oModelGlobal = sap.ui.getCore()
				.getModel()
			var that = this;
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
							requestUri: oModelGlobal.oData.Ip + "/sap/opu/odata/sap/ZQR002_SRV/CreatePackHuSet?$filter= CodigoQR  eq '" + codQr + "'",
							method: "Get",

							data: pushData2 //JSON.stringify(pushData)
						};
						OData.request(request,
							function (data, oEvent) { //Success Callback
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

								var codError = data.results[0].LogNumber;
								var codCaja = data.results[0].CajaNueva;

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
								sap.ui.getCore().getModel().setProperty("/callingOdataBoolean", true);

								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							});
					},
					function (err) {
						//Error Callback:
						sap.ui.getCore().getModel().setProperty("/callingOdataBoolean", true);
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

		callOdataObtenerDatosCaja: function(codCaja) {
			var oModelGlobal = sap.ui.getCore()
				.getModel();

			oModelGlobal.setProperty("/NuevaCaja/UnidadManipulacion", codCaja);

			var pushData = {
				"UnidadManipulacion": codCaja,
				"Componentes": [{

				}]
			};
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);

			var that = this;
			var header_xcsrf_token;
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
							requestUri: oModelGlobal.oData.Ip + "/sap/opu/odata/sap/ZQR002_SRV/NewBoxHeaderSet", ///RequestSet('100000000505')
							method: "POST",

							data: pushData //JSON.stringify(pushData)
						};
						OData.request(request,
							function(data, oEvent) { //Success Callback
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
								console.log('DATA DE LA CAJA CREADA:', data)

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
								oModelGlobal.setProperty("/CajaCompleta/Componentes", []);
								oModelGlobal.setProperty("/CajaCompleta/Componentes/results", componentes);


								//oModelGlobal.setProperty("/CajaCompleta", data);
								that.byId("button0_trikiToNuevaCaja").fireEvent("press");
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


		checkError: function(codError,codCaja = "") {
			var oModelGlobal = sap.ui.getCore()
				.getModel();

			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);

			var stringMostrar = "unknow";
			var pushData = {};
			var header_xcsrf_token;
			var that = this;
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
								//check si el error es "La un.almacén indicada XXXXX es una subunidad de manip."
								//hardcodeo feo pedido por el consultor
								//si eso, omitir el error popup
								var errorText = stringMostrar;
								var strInit = "La un.almacén indicada";
								var strFinal = "es una subunidad de manip.";
								var strInitEN = "Entered storage unit";
								var strFinalEN = "is a lower-level HU";

								var errorTextInit = errorText.substring(0, strInit .length);
								var errorTextFinal = errorText.substring(errorText.length - strFinal.length, errorText.length);
								var errorTextInitEN = errorText.substring(0, strInitEN .length);
								var errorTextFinalEN = errorText.substring(errorText.length - strFinalEN.length, errorText.length);



								// if( (strInit.localeCompare(errorTextInit) === 0 && strFinal.localeCompare(errorTextFinal) === 0 ) || (strInitEN.localeCompare(errorTextInitEN) === 0 && strFinalEN.localeCompare(errorTextFinalEN) === 0 ) )
								// {
								// 	that.callOdataObtenerDatosCaja(codCaja);
								// }else {
								var dialog = new Dialog({
									title: "Error",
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
										sap.ui.getCore().getModel().setProperty("/callingOdataBoolean", true);
										var event = sap.ui.getCore().getModel().getProperty("/callingOdataBooleanEvent");
										event.setEnabled(true);
									}
								});
								dialog.open();
								// }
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
			oModelGlobal.setProperty("/NuevaCaja/PesoNuevaCaja", pesoUpdated );


			// var oModel, aData = [{
			// 	value: pesoUpdated,
			// 	step: 0.1,
			// 	min: 0,
			// 	max: 9999999,
			// 	displayValuePrecision: 2
			// }];
			// oModel = new JSONModel({
			// 	modelData: aData
			// });
			// this.byId("idTable")
			// 	.setModel(oModel);


			MessageToast.show("Peso de la caja cambiado a '" + pesoUpdated + "' Kg");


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
			sap.ui.getCore().getModel().setProperty("/callingOdataBoolean", true);
			var event = sap.ui.getCore().getModel().getProperty("/callingOdataBooleanEvent");
			event.setEnabled(true);
		}

	});
	return StepInputController;
});
