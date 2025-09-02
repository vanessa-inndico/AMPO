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
	return Controller.extend("SAT.controller.sat.DatosComponenteAnnadirComopnenteToCaja", {
		/**
		 * Antes de cargar la vista se llama al metodo scan para que se incie el scaner.
		 */
		onInit: function() {

			this.byId("page").setModel(sap.ui.getCore().getModel());
			this.onDataReceived();
		},
		/**
		 *  En funcion del evento, esto es de que view venga, se llama a un metodo u a otro. Se ejecuta antes de renderizar la view actual
		 */
		onBeforeRendering: function() {
			var eventBus = sap.ui.getCore()
				.getEventBus();

			// 1. ChannelName, 2. EventName, 3. Function to be executed, 4. Listener
			eventBus.subscribe("MainDetailChannelDatosComponenteNuevaCaja", "onNavigateEventDatosComponenteNuevaCaja", this.onDataReceived, this);

		},
		/**
		 *  Carga los datos en la vista
		 */
		onDataReceived: function(channel, event, data) {
			var oModelGlobal = sap.ui.getCore()
				.getModel();

			var cantidadActual = oModelGlobal.oData.ComponenteSeleccioando.CantActual;
			if(cantidadActual%1 ===0){
				cantidadActual = parseInt(cantidadActual);
			}
			var cantidadPendiente = oModelGlobal.oData.ComponenteSeleccioando.CantPendiente;
			if(cantidadPendiente%1 ===0){
				cantidadPendiente = parseInt(cantidadPendiente);
			}
			var posicion = parseInt(oModelGlobal.oData.ComponenteSeleccioando.PosPedido);
			this.byId("PedidoLabel").setText( oModelGlobal.oData.ComponenteSeleccioando.DocPedido);
			this.byId("CantidadActualLabel")
				.setText( cantidadActual);
			this.byId("CantidadPendienteLabel")
				.setText( cantidadPendiente);
			this.byId("UbicaionLabel")
				.setText( oModelGlobal.oData.ComponenteSeleccioando.Ubicacion);
			this.byId("UMpLabel")
				.setText( oModelGlobal.oData.ComponenteSeleccioando.ComponenteSeleccioandoCodigoQr);
			this.byId("ItemLabel").setText(posicion);

			//24ASD017 Añadir campo Shutdown
			this.byId("ShutdownLabel").setSelected(oModelGlobal.oData.ComponenteSeleccioando.Shutdown); 
		},
		/**
		 * pop-up de texto libre del campo Observation
		 */
		insertDialog: function(oEvent) {
			var oModelGlobal = sap.ui.getCore()
				.getModel();

			if (oModelGlobal.oData.ComponenteSeleccioando.Observation === undefined) {
				oModelGlobal.setProperty("/ComponenteSeleccioando/Observation", " ");

			}
			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			var observTitleStr = oResourceBundle.getText("sat_DatosComponenteAnnadirComponenteToCaja_observTitleStr");
			var observTextStr = oResourceBundle.getText("sat_DatosComponenteAnnadirComponenteToCaja_observTextStr");
			var observTextPlaceholderStr = oResourceBundle.getText("sat_DatosComponenteAnnadirComponenteToCaja_observTextPlaceholderStr");

			var dialog = new Dialog({
				title: observTitleStr,
				type: "Message",
				content: [
					new Label({
						text: observTextStr,
						labelFor: "submitDialogTextarea"
					}),
					new TextArea("submitDialogTextarea", {
						value: oModelGlobal.oData.ComponenteSeleccioando.Observation,
						width: "100%",
						placeholder: observTextPlaceholderStr,
						// liveChange: function(oEvent) {
						// 	var sText = oEvent.getParameter("value");
						// 	//oModelGlobal.setProperty("/ComponenteSeleccioando/Observation",sText );
						//
						// 	var parent = oEvent.getSource()
						// 		.getParent();
						// 	parent.getBeginButton()
						// 		.setEnabled(sText.length > 0);
						// }
					})
				],
				beginButton: new Button({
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
		/**
		 *  Llama al odata "/ZQR002_SRV/ConfirmOTSet"
		 */
		callOdataConfirmarOT: function() {
			var oModelGlobal = sap.ui.getCore()
				.getModel();
			var codigoQRComponente = oModelGlobal.oData.ComponenteSeleccioando.ComponenteSeleccioandoCodigoQr;
			var observation = oModelGlobal.oData.ComponenteSeleccioando.Observation;
			sap.ui.getCore().getModel().setProperty("busyIndicatorVisible", true);
			//llamada odata
			var pushData = {};
			var header_xcsrf_token;
			var that = this;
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
							requestUri: oModelGlobal.oData.Ip +"/sap/opu/odata/sap/ZQR002_SRV/ConfirmOTSet?$filter=CodigoQR eq '" + codigoQRComponente +
								"' and Observaciones eq '" + observation + "'",
							method: "Get",
							data: pushData //JSON.stringify(pushData)
						};
						OData.request(request,
							function(data, oEvent) { //Success Callback
								sap.ui.getCore().getModel().setProperty("busyIndicatorVisible", false);
								var codError = data.results[0].LogNumber;

								if (codError !== "") {
									that.checkError(codError);
									that.byId("button_nav_back")
										.fireEvent("press");
								}else{
									that.callOdataObtenerDatosCaja();
								}
							},
							function(err) {
								//Error Callback:
								sap.ui.getCore().getModel().setProperty("busyIndicatorVisible", false);
							});
					},
					function(err) {
						//Error Callback:
						sap.ui.getCore().getModel().setProperty("busyIndicatorVisible", false);
					});
				//fin llamada odata

			}).catch( err => {
				console.log('error');
								var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
				var textStr= oResourceBundle.getText("satErrorConection");
				sap.m.MessageToast.show(textStr);
				sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});

		},
		/**
		 *  Llama al odata "ZQR002_SRV/NewBoxHeaderSet"
		 */
		callOdataObtenerDatosCaja: function() {
			var oModelGlobal = sap.ui.getCore()
				.getModel();
			// post jaime
			var unidadManipulacionCaja = oModelGlobal.oData.NuevaCaja.UnidadManipulacion;

			var pushData = {
				"UnidadManipulacion": unidadManipulacionCaja,
				"Componentes": [{

				}]
			};
			sap.ui.getCore().getModel().setProperty("busyIndicatorVisible", true);

			var that = this;
			var header_xcsrf_token;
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
								sap.ui.getCore().getModel().setProperty("busyIndicatorVisible", false);

								var oModelGlobal = sap.ui.getCore()
									.getModel();
								//jon_19feb
								var numImg = oModelGlobal.getProperty("/CajaCompleta/numImg");
								oModelGlobal.setProperty("/CajaCompleta", data);
								oModelGlobal.setProperty("/CajaCompleta/numImg", numImg);

								that.byId("button_TRIKIGuardar")
									.fireEvent("press");

							},
							function(err) {
								//Error Callback:
								sap.ui.getCore().getModel().setProperty("busyIndicatorVisible", false);
								alert("error con la conexión");
							});

					},
					function(err) {
						//Error Callback:
						sap.ui.getCore().getModel().setProperty("busyIndicatorVisible", false);
						alert("error con la conexión");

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
		 * pop-up "No se ha tomado ninguna foto, por favor tome alguna para poder continuar" --> Informa al usuario de que debe tomar una foto para poder continuar.
		 */
		popUpGuardarRecepcionNoImagenTomada: function(oEvent) {

			var checkIfImage = false;
			var that = this;
			var imgCheckerStr = "{i18n>sat_DatosComponenteAnnadirComponenteToCaja_ImgChecker}";
			var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
			var imgCheckerStr = oResourceBundle.getText("sat_DatosComponenteAnnadirComponenteToCaja_ImgChecker");
			if (checkIfImage) {
				var dialog = new Dialog({
					title: "Error",
					type: "Message",
					content: new Text({
						text:imgCheckerStr
					}),
					beginButton: new Button({
						text: "OK",

						press: function() {
							that.callOdataConfirmarOT();
							dialog.close();

						}
					}),
					afterClose: function() {
						dialog.destroy();
					}
				});
				dialog.open();
			} else {
				// go to Initial view
				that.byId("button_TRIKIGuardar")
					.fireEvent("press");
			}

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
		 *  si un odata devuelve codError  se consulta con sap (ZCAUTILITIES_SRV/GetLogErrorSet) cúal es el mensaje del error y se muestra por pantalla como po-up
		 */
		checkError: function(codError) {
			var oModelGlobal = sap.ui.getCore()
				.getModel();


			sap.ui.getCore().getModel().setProperty("busyIndicatorVisible", true);

			var stringMostrar = "";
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
						var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
						var textStr= oResourceBundle.getText("sat_Datos_Componente_usuarioCorrecto");
						OData.request(request,
							function(data, oEvent) { //Success Callback
								sap.ui.getCore().getModel().setProperty("busyIndicatorVisible", false);

								var codError = data.results[0].LogNumber;
								if (data.results[0] !== undefined) {
									stringMostrar = data.results[0].Mensaje;
								} else if (codError === "") {
									stringMostrar = textStr;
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
								sap.ui.getCore().getModel().setProperty("busyIndicatorVisible", false);

							});
					},
					function(err) {
						//Error Callback:
						sap.ui.getCore().getModel().setProperty("busyIndicatorVisible", false);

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
		 *  Vuelve a la view previa si se dispone de conexiona  internet
		 */
		goBack: function(oEvent) {
			var that = this;
			var urlFetch =sap.ui.getCore().getModel().getProperty("/Ip") + "/sap/opu/odata/sap/ZCAUTILITIES_SRV" ;
			this.timeout(sap.ui.getCore().getModel().getProperty("/timeOutSecs"), fetch(urlFetch)).then(function(response) {

				that.byId("button_nav_back_triki").fireEvent("press");
			}).catch( err => {
				console.log('error');
				// var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle(); 
				// var titleStr= oResourceBundle.getText("sharepointErrorConection");
				// sap.m.MessageToast.show(titleStr);
				const message = 'Error: ' + err
				sap.m.MessageToast.show(message);
				sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});

		},
		/**
		 *  Routing  method
		 */
		action: function(oEvent) {
			var that = this;


			var eventBus = sap.ui.getCore().getEventBus();

			var selectedButton = oEvent.mParameters.id.substring(
				oEvent.mParameters.id.lastIndexOf("--button") + 2,
				oEvent.mParameters.id.length
			);
			if (selectedButton === "button_nav_back_triki") {
				eventBus.publish("MainDetailChannelInformacionCaja", "onNavigateEventInformacionCaja", sap.ui.getCore()
					.getModel());
			}
			else if(selectedButton ==="button_camera") {
				eventBus.publish("DetailChannelimageGalleryComponente", "NavigateEventimageGalleryComponente", sap.ui.getCore().getModel());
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
});
