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
	"sap/m/TextArea",
	'jquery.sap.global',
	'sap/m/MessageBox',
	'sap/ui/model/SimpleType',
	'sap/ui/model/ValidateException'

], function(Controller, JSONModel, ODataModel, Button, Dialog, Text, Input, Label, MessageToast, TextAreal, global, MessageBox, SimpleType,
			ValidateException) {
	"use strict";
	var picker;
	return Controller.extend("SAT.controller.sat.EscanearRecepcion", {
		/**
		 * Antes de cargar la vista se llama al metodo scan para que se incie el scaner.
		 */
		onInit: function() {
			this.byId("page").setModel(sap.ui.getCore().getModel());
			this.scan();
			console.log('PANTALLA DE ESCANEO DE RECEPCIÓN')
		},
		/**
		 *  Actualiza el valor del componente input de introduccion manual de codigo
		 */
		handleLiveChange: function(oEvent) {
			var newValue = oEvent.getParameter("value");
			this.byId('Input_of_UMp').setValue(newValue);

		},
		/**
		 *  En funcion del evento, esto es de que view venga, se llama a un metodo u a otro. Se ejecuta antes de renderizar la view
		 */
		onBeforeRendering: function() {
			var eventBus = sap.ui.getCore()
				.getEventBus();
			eventBus.subscribe("MainDetailChannelEscanearRecepcion", "onNavigateEventEscanearRecepcion", this.scan, this);
			eventBus.subscribe("DetailChannelToSuccessRecepccion", "NavigateEventToSuccessRecepccion", this.successCase, this);
		},
		/**
		 *  Sirve para cambiar de de escaner de Scandit a Scaner manual (introducir por tecvlado el codigo)
		 */
		button_scanPress: function (oEvent) {
			var oModelGlobal = sap.ui.getCore().getModel();
			if(oModelGlobal.oData.scanning){

				oModelGlobal.setProperty("/scanning", false);
				this.byId("manualScanBox").setVisible(true);
				this.byId("button_scanditScan").setVisible(true);
				this.byId("button_manualScan").setVisible(false);
				if(picker){
					picker.cancel();
				}
			}else{
				oModelGlobal.setProperty("/scanning", true);
				this.byId("manualScanBox").setVisible(false);
				this.byId("button_scanditScan").setVisible(false);
				this.byId("button_manualScan").setVisible(true);
				this.scan();

			}

		},
		/**
		 *  En caso de exito en la deteccion se llama a la funcion callOdata con el codigo leido.
		 */
		successCase: function (oEvent) {
			var oModelGlobal = sap.ui.getCore().getModel();
			var resultadosEscaneo =	oModelGlobal.oData.currentScanditPickerResult;
			this.byId("Input_of_UMp").setValue(resultadosEscaneo)
			oModelGlobal.setProperty("/Componente/UMp", resultadosEscaneo);
			this.callOdata();

		},
		/**
		 *  Scandit. Abre el scaner desarrollado por Scandit. En caso de exito en la deteccion llama a la funcionsuccessCase.
		 */
		scan: function (oEvent) {
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			document.activeElement.blur();
			var oModelGlobal = sap.ui.getCore().getModel();
			oModelGlobal.setProperty("/scanning", true);
			this.byId("button_scanditScan").setVisible(false);
			this.byId("button_manualScan").setVisible(true);
			oModelGlobal.setProperty("/currentScanditPicker", 1);
			var that = this;
			// Scandit.License.setAppKey(
			// 	"AZqNyg2bLdxmFnaCvzydCtUjhV8fE6xKaTWYKc5RLFbnJv0x2nCb+U1j++dVHpLgywtk9R9PFMQPGz8s638Grihg9fkZIp4jz2qKscF4wtDYU3FyhiQi82cpuKIQJJBNsSyxyU0VpbTht4oKmxZSVcelqItHMISbwNpYMDkFvUzwllXI6TZGnkYvOLTKLnW6l0ew5tsBQfmr+dIvAO9G/YPAR+K3O1BuAfn9H9+XXIjFsxNIGrnEzSmgjy0+Ioh3dyTz7njgBYaPVSbSR5WRUgzldEnPoaur1utVJ/CRzOxUSLySzS12G+mfLZatf5MVwrl4xDa+r6V7US1nJaVt7ebV/K7ohbKs0GRdCdpluYsXvVaPMYrnOFRByPtq7bGX+T6cH4PmRy6Bq+1pTqfxUg4XgTXyPfvPcmPPELrSzUcS8H3HrMvjDEG+1rsNOeJ7ZW4JgpEQibGvkQvNA99z89MAln3Oa331OM+fpXZYtMIBTSHgtJmUwfJZhoepeP+RACAUVQzDdHigT0tTlVma5HV8Op2ObUrOKRhDD3Ntkv7tlD1ImS3mXFMyMbu9FvcoZibQz4prDl+xM0fAmn2dV5xFodSYizc0xtZ2hsrJmMOJ/k2LpOge5d2NywNTXAJ0YekC3adDi3gaveh0WlB+2Fr3ooCXKSiVQF1ATHY1oWEeO/YagAG3q41M8FIu67iz45WR1xUlwUsie0GpFufrtk3MHOoPdYf6m/tKjEqVbrk3BjpfSlgXqJklgOnLAqjsX0ZkAlfEwDQO8KXmpoN2RlTLtGybGnZEgkOF9LMcb7/p+mLdRt4="
			// );
			Scandit.License.setAppKey(sap.ui.getCore().getModel().oData.ScanditKey);
			// Scandit.ScanCase.State.STANDBY;
			var settings = new Scandit.ScanSettings();
			settings.setSymbologyEnabled(Scandit.Barcode.Symbology.DATA_MATRIX, true);
			settings.setSymbologyEnabled(Scandit.Barcode.Symbology.CODE39, true);
			settings.setSymbologyEnabled(Scandit.Barcode.Symbology.CODE128, true);
			picker = new Scandit.BarcodePicker(settings);
			picker.getOverlayView().setGuiStyle(Scandit.ScanOverlay.GuiStyle.LASER);
			picker.setMargins(new Scandit.Margins(0, 70, 0, 50), new Scandit.Margins(0, 70, 0, 50), 0);
			if (window.screen.availHeight >= 650){
				picker.setMargins(new Scandit.Margins(0, 70, 0, 90), new Scandit.Margins(0, 70, 0, 50), 0);

			}
			picker.show(success, null, failure);
			function explode(){
				picker.switchTorchOn(true);
			}
			setTimeout(explode, 300);
			picker.startScanning();
			function success(session) {
				//esto es un triki porque al poner el scaner de Scandit en No Full Screen --> picker.setMargins <-- Siempre se llama a la funcion de succes del primer scaner abierto
				//esto es porque en vez incrustsarlo en la view actual, se crea una subview. Tiene que ver alguna manera menos neoandertal de codearlo pero aunque he hablado con los de scandit
				//no han sabido solucionarme el problema.
				var oModelGlobal = sap.ui.getCore().getModel();
				var resultadosEscaneo = session.newlyRecognizedCodes[0].data.trim();
				oModelGlobal.setProperty("/currentScanditPickerResult", resultadosEscaneo);

				session.picker.stopScanning();
				session.picker.cancel();
				if(oModelGlobal.oData.currentScanditPicker) {
					switch (oModelGlobal.oData.currentScanditPicker) {
						case 1:
							var eventBus = sap.ui.getCore().getEventBus();
							eventBus.publish("DetailChannelToSuccessRecepccion", "NavigateEventToSuccessRecepccion", sap.ui.getCore().getModel());

							break;
						case 2:
							var eventBus = sap.ui.getCore().getEventBus();
							eventBus.publish("DetailChannelToSuccessNuevaCaja", "NavigateEventToSuccessNuevaCaja", sap.ui.getCore().getModel());
							break;
						case 3:
							var eventBus = sap.ui.getCore().getEventBus();
							eventBus.publish("DetailChannelToSuccessAddComponent", "NavigateEventToSuccessAddComponent", sap.ui.getCore().getModel());
							break;
						case 4:
							var eventBus = sap.ui.getCore().getEventBus();
							eventBus.publish("DetailChannelToSuccessEditCaja", "NavigateEventToSuccessEditCaja", sap.ui.getCore().getModel());
							break;
						default:
							picker.cancel();
					}
				}else {
					picker.cancel();
				}

			}
			function failure(error) {
				if(picker){
					picker.cancel();
				}


			}
		},
		/**
		 *  Leer el valor del componente input de la pantalla y llama al metodo callOdata
		 */
		scanWithoutSkandit: function (oEvent) {
			var resultadosEscaneo = this.byId("Input_of_UMp")
				.getValue();
			var oModelGlobal = sap.ui.getCore()
				.getModel();

			oModelGlobal.setProperty("/Componente/UMp", resultadosEscaneo);
			this.callOdata();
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
		 *  llamar al odata "ZQR002_SRV/ValidCodQRSet" y si no da error se llama al odata "ZQR002_SRV/GetAdditionDataSet"
		 */
		callOdata: function(){
			var oModelGlobal = sap.ui.getCore()
				.getModel();
			var userId = oModelGlobal.oData.UserId;
			var codigoQR = oModelGlobal.oData.Componente.UMp;

			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
			//LLamar al primer odata
			var pushData = {};
			var header_xcsrf_token;
			var that = this;
			// that.timeout(sap.ui.getCore().getModel().getProperty("/timeOutSecs"), fetch(sap.ui.getCore().getModel().oData.Ip)).then(function(response) {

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
							requestUri: oModelGlobal.oData.Ip +"/sap/opu/odata/sap/ZQR002_SRV/ValidCodQRSet?$filter=Usuario eq '" + userId + "' and CodigoQR eq '" +
								codigoQR + "'",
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
									that.byId("button_TRIKI")
										.fireEvent("press");
								}
								//segnda llamada de odata
								var pushData2 = {
									"Codigoqr": codigoQR,
									"Visualizar": "",
									"UbicacionesKitSet": [{

									}]
								};
								var header_xcsrf_token2;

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
											requestUri: oModelGlobal.oData.Ip + "/sap/opu/odata/sap/ZQR002_SRV/AdditionDataSet",
											method: "POST",

											data: pushData2 //JSON.stringify(pushData)
										};
										OData.request(request,
											function(data, oEvent) { //Success Callback
												sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
												var codError = data.Lognumber;
												var pedido;
												if (codError !== "") {
													that.checkError(codError);
													that.byId("button_TRIKI")
														.fireEvent("press");

												}else if(data.Pospedido === "000000"){
													//	en este caso se esta escaneando una caja. Otra de las 100 cosas que se han decidido post-diseño
													oModelGlobal.setProperty("/Componente/Ubicacion", data.UbicacionPropuesta);
													oModelGlobal.setProperty("/Componente/Item", data.Pospedido);
													oModelGlobal.setProperty("/Componente/CantActual", data.Cantactual);
													oModelGlobal.setProperty("/Componente/CantPendiente", data.Cantpendiente);
													oModelGlobal.setProperty("/Componente/checkImage", false);

													//23APP021. 23.04.2023
													oModelGlobal.setProperty("/Componente/Kit", data.Kit);

													//24ASD017. 08.08.2024
													if (data.Shutdown == 'S') {
														oModelGlobal.setProperty("/Componente/Shutdown", true);
													} else {
														oModelGlobal.setProperty("/Componente/Shutdown", false);
													};

													const posiciones = [ data.Pospedido ];
													oModelGlobal.setProperty("/Componente/PosicionesInd", posiciones);

													var ubicacionesKitSet = [];
													for (var ubication in data.UbicacionesKitSet.results) {
														//check if exixt
														var exist = false;
														for (var ubication_existe in ubicacionesKitSet) {
															if (ubicacionesKitSet[ubication_existe].key === data.UbicacionesKitSet.results[ubication].Ubicacionkit)
																exist = true;

														}
														if(!exist){
															ubicacionesKitSet.push(
																{
																	text:data.UbicacionesKitSet.results[ubication].Ubicacionkit,
																	key: data.UbicacionesKitSet.results[ubication].Ubicacionkit
																});
														}

													}
													oModelGlobal.setProperty("/Componente/UbicacionesKitSet", ubicacionesKitSet);
													that.callOdataObtenerDatosCaja(codigoQR);
													oModelGlobal.setProperty("/Componente/isCaja", true);

												}else{
													oModelGlobal.setProperty("/Componente/Ubicacion", data.UbicacionPropuesta);
													oModelGlobal.setProperty("/Componente/Item", data.Pospedido);
													oModelGlobal.setProperty("/Componente/CantActual", data.Cantactual);
													oModelGlobal.setProperty("/Componente/CantPendiente", data.Cantpendiente);
													oModelGlobal.setProperty("/Componente/Pedido", data.Docpedido);

													//23APP021. 23.04.2023
													oModelGlobal.setProperty("/Componente/Kit", data.Kit);

													//24ASD017. 08.08.2024
													if (data.Shutdown == 'S') {
														oModelGlobal.setProperty("/Componente/Shutdown", true);
													} else {
														oModelGlobal.setProperty("/Componente/Shutdown", false);
													};

													const posiciones = [ data.Pospedido ];
													oModelGlobal.setProperty("/Componente/PosicionesInd", posiciones);

													var ubicacionesKitSet = [];
													for (var ubication in data.UbicacionesKitSet.results) {
														//check if exixt. duplicates check
														var exist = false;
														for (var ubication_existe in ubicacionesKitSet) {
															if (ubicacionesKitSet[ubication_existe].key === data.UbicacionesKitSet.results[ubication].Ubicacionkit)
																exist = true;

														}
														if(!exist){
															ubicacionesKitSet.push(
																{
																	text:data.UbicacionesKitSet.results[ubication].Ubicacionkit,
																	key: data.UbicacionesKitSet.results[ubication].Ubicacionkit
																});
														}

													}
													oModelGlobal.setProperty("/Componente/UbicacionesKitSet", ubicacionesKitSet);
													oModelGlobal.setProperty("/Componente/checkImage", false);
													oModelGlobal.setProperty("/Componente/isCaja", false);
													that.byId("buttonToDatosComponente")
														.fireEvent("press");

												}



											});
									},	function failure(error) {
										sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
										alert("Conection error" );
									});
								//fin segunda llamada odata


							});
					},	function failure(error) {
						sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
						alert("Conection error" );
					});
				//fin llamada primer odata

			// }).catch( err => {
			// 	console.log('error');
			// 	var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
			// 	var textStr= oResourceBundle.getText("satErrorConection");
			// 	sap.m.MessageToast.show(textStr);
			// 	sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			// });

		},

		/**
		 *  llamar al odata "ZQR002_SRV/NewBoxHeaderSet" para crear una caja a partir del cod y obeter sus datos.
		 */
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
			that.timeout(sap.ui.getCore().getModel().getProperty("/timeOutSecs") , fetch(sap.ui.getCore().getModel().oData.Ip)).then(function(response) {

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
							requestUri: oModelGlobal.oData.Ip + "/sap/opu/odata/sap/ZQR002_SRV/NewBoxHeaderSet",
							method: "POST",

							data: pushData //JSON.stringify(pushData)
						};
						OData.request(request,
							function(data, oEvent) { //Success Callback
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

								var oModelGlobal = sap.ui.getCore()
									.getModel();
									
								oModelGlobal.setProperty("/Componente/Pedido", data.Pedido);
								//23APP021: 20.03.2024. Enviamos info adicional
								oModelGlobal.setProperty("/Componente/Kit", data.Kit);
								oModelGlobal.setProperty("/Componente/Posiciones", data.Componentes);

								that.byId("buttonToDatosComponente")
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
				// sap.m.MessageToast.show(textStr);
				sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});

		},

		/**
		 *  si un odata devuelve codError  se consulta con sap (ZCAUTILITIES_SRV/GetLogErrorSet) cúal es el mensaje del error y se muestra por pantalla como po-up
		 */
		checkError: function(codError) {
			var oModelGlobal = sap.ui.getCore()
				.getModel();
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);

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
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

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
											var oModelGlobal = sap.ui.getCore().getModel();
											// oModelGlobal.setProperty("/scanning", false);
											that.button_scanPress();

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
		action: function(oEvent) {
			var that = this;
			var eventBus = sap.ui.getCore()
				.getEventBus();
			var oModelGlobal = sap.ui.getCore()
				.getModel();
			var selectedButton = oEvent.mParameters.id.substring(
				oEvent.mParameters.id.lastIndexOf("--button") + 2,
				oEvent.mParameters.id.length
			);



			if(selectedButton ==="buttonToDatosComponente") {
				eventBus.publish("DetailChannelDatosComponente", "NavigateEventDatosComponente", sap.ui.getCore()
					.getModel());
			}else			if(selectedButton ==="button_nav_back") {
				oModelGlobal.setProperty("/scanning", true);
				this.button_scanPress();
				// oModelGlobal.setProperty("/scanning", true);
			}
			// if(picker){
			// 	picker.cancel();
			// 	picker = 	null;
			// }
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
