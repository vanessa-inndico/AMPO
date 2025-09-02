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
			ValidateException) {	"use strict";
	var picker;
	return Controller.extend("SAT.controller.sat.EscanearAnnadirComopnenteToCaja", {
		/**
		 * Antes de cargar la vista se llama al metodo scan para que se incie el scaner.
		 */
		onInit: function() {
			this.byId("page").setModel(sap.ui.getCore().getModel());
			var oModelGlobal = sap.ui.getCore()
				.getModel();
			oModelGlobal.setProperty("/scanning", false);
			this.button_scanPress();
		},
		/**
		 *  Leer el valor del componente input de la pantalla y llama al metodo callOdata
		 */
		scanWithoutSkandit: function(oEvent) {
			var oModelGlobal = sap.ui.getCore()
				.getModel();
			var input_UMp = this.byId("Input_of_UMp")
				.getValue();

			oModelGlobal.setProperty("/NuevaCaja/NuevoComponente", input_UMp);
			this.callOdata();

		},
		/**
		 *  En funcion del evento, esto es de que view venga, se llama a un metodo u a otro. Se ejecuta antes de renderizar la view
		 */
		onBeforeRendering: function() {
			var eventBus = sap.ui.getCore()
				.getEventBus();

			// 1. ChannelName, 2. EventName, 3. Function to be executed, 4. Listener
			//eventBus.subscribe("DetailChannelEscanearComponenteToCaja", "NavigateEventEscanearComponenteToCaja", this.scan, this);
			eventBus.subscribe("DetailChannelEscanearComponenteToCaja", "NavigateEventEscanearComponenteToCaja", this.scan, this);
			eventBus.subscribe("DetailChannelToSuccessAddComponent", "NavigateEventToSuccessAddComponent", this.successCase, this);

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
				this.byId("Input_of_UMp").setEnabled(true);
				// picker.stopScanning();
				// picker.setMargins(new Scandit.Margins('100%', '100%', '100%', '100%'), new Scandit.Margins('100%', '100%', '100%', '100%'), 0);
				// picker.show(null, null, null);
				if(picker){
					picker.cancel();
				}
			}else{
				oModelGlobal.setProperty("/scanning", true);
				this.byId("manualScanBox").setVisible(false);
				this.byId("button_scanditScan").setVisible(false);
				this.byId("button_manualScan").setVisible(true);
				this.byId("Input_of_UMp").setEnabled(false);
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
			oModelGlobal.setProperty("/NuevaCaja/NuevoComponente", resultadosEscaneo);
			this.callOdata();

		},
		/**
		 *  Scandit. Abre el scaner desarrollado por Scandit. En caso de exito en la deteccion llama a la funcionsuccessCase.
		 */
		scan: function (oEvent) {
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			document.activeElement.blur();
			if(picker){
				picker.cancel();
				picker = 	null;
			}
			var oModelGlobal = sap.ui.getCore().getModel();
			// if(!oModelGlobal.getProperty("/scanning")){
			// 	this.button_scanPress();
			// }
			oModelGlobal.setProperty("/scanning", true);
			this.byId("button_scanditScan").setVisible(false);
			this.byId("button_manualScan").setVisible(true);
			oModelGlobal.setProperty("/currentScanditPicker", 3);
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
		 *  llamar al odata "ZQR002_SRV/ReadWeightSet"
		 */
		callOdata: function() {
			var oModelGlobal = sap.ui.getCore()
				.getModel();

			var codigoQR = oModelGlobal.oData.NuevaCaja.NuevoComponente;
			var unidadManipulacion = oModelGlobal.oData.CajaCompleta.UnidadManipulacion;

			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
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
							requestUri: oModelGlobal.oData.Ip +"/sap/opu/odata/sap/ZQR002_SRV/ReadWeightSet?$filter= CodigoQR eq '" + codigoQR +
								"' and ValidarKit eq 'X' and UnidadManipulacion eq '" + unidadManipulacion + "'",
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
									var pesoCajaSap = undefined;
									if (data.results[0].Peso !== undefined) {
										pesoCajaSap = data.results[0].Peso;
									}
									if (parseInt(data.results[0].Peso) == 0){
										pesoCajaSap = undefined;
									}

									oModelGlobal.setProperty("/NuevaCaja/PesoNuevoComponente", pesoCajaSap);
									var oModel, aData = [{
										value: sap.ui.getCore().getModel().getProperty("/NuevaCaja/PesoNuevoComponente")
										// ,step: 0.1,
										// min: 0,
										// max: 99999999999,
										// displayValuePrecision: 2
									}];
									oModel = new JSONModel({
										modelData: aData
									});
									sap.ui.getCore().getModel().setProperty("/NuevaCaja/modeloPesoStepInput",oModel);
									that.byId("buttonToIntroducirPeso").fireEvent("press");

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
									title: "Confirm",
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

			if(selectedButton ==="buttonToIntroducirPeso") {
				eventBus.publish("MainDetailChannelObtenerPesoNuevoComponente", "onNavigateEventObtenerPesoNuevoComponente", sap.ui.getCore()
					.getModel());
			}else 				if(selectedButton ==="button_nav_back") {
				oModelGlobal.setProperty("/scanning", false);
				// this.button_scanPress();
				eventBus.publish("MainDetailChannelNuevaCaja", "onNavigateEventNuevaCaja", sap.ui.getCore()
					.getModel());
			}
			if(picker){
				picker.cancel();
				picker = 	null;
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
