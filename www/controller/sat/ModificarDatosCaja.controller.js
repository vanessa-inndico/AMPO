sap.ui.define([
	"jquery.sap.global",
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/m/MessageToast",
	"sap/m/Button",
	"sap/m/Dialog",
	"sap/m/Input",
	"sap/m/Label",
	"sap/m/Text",
	"sap/m/TextArea"
], function(jQuery, Controller, JSONModel, MessageToast, Button, Dialog, Input, Label, Text, TextArea) {
	"use strict";

	var StepInputController = Controller.extend("SAT.controller.sat.ModificarDatosCaja", {

		onInit: function() {

			this.byId("page").setModel(sap.ui.getCore().getModel());
			this.onDataReceived();
		},
		onBeforeRendering: function() {
			var eventBus = sap.ui.getCore()
				.getEventBus();

			// 1. ChannelName, 2. EventName, 3. Function to be executed, 4. Listener
			eventBus.subscribe("MainDetailChannelModificarDatosCaja", "onNavigateEventModificarDatosCaja", this.onDataReceived, this);

			// this.onDataReceived();
		},

		onDataReceived: function() {
			var oModelGlobal = sap.ui.getCore()
				.getModel();

			var pesoNuevaCaja = oModelGlobal.oData.EditarCaja.PesoCajaEditar;
			var oModel, aData = [{
				value: pesoNuevaCaja,
				step: 0.1,
				min: 0,
				max: 99999999999,
				displayValuePrecision: 2
			}];
			oModel = new JSONModel({
				modelData: aData
			});
			this.getView()
				.setModel(oModel);

			this.byId("codCajaLabel").setText(oModelGlobal.oData.EditarCaja.UMpCajaEditar);
			this.byId("motivoLabel").setText(oModelGlobal.oData.EditarCaja.MotivoCajaEditar);
			if(oModelGlobal.oData.EditarCaja.PendienteCajaEditar === 'X'){
				this.byId("box_pendienteCheck").setSelected(true);
			}



		},

		/**
		 * Change event handler.
		 * @param {sap.ui.base.Event} oEvent the event
		 */
		onChange: function(oEvent) {
			MessageToast.show("Peso de la caja cambiado a '" + oEvent.getParameter("value") + "' Kg");
			var oModelGlobal = sap.ui.getCore()
				.getModel();

			oModelGlobal.setProperty("/EditarCaja/PesoCajaEditar", oEvent.getParameter("value"));
		},

		/**
		 * pop-up de texto libre
		 */
		insertDialog: function(oEvent) {
			var oModelGlobal = sap.ui.getCore()
				.getModel();

			if (oModelGlobal.oData.EditarCaja.ObservacionesCajaEditar === undefined) {
				oModelGlobal.setProperty("/EditarCaja/ObservacionesCajaEditar", " ");

			}
			var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
			var titelStr= oResourceBundle.getText("sat_Datos_Componente_Observaciones");
			var textStr= oResourceBundle.getText("sat_Datos_Componente_Observaciones_popUp_text");
			var textStr_ok= oResourceBundle.getText("sat_EscanearAnnadirComponenteToCaja_aceptar");
			var textStr_cancel= oResourceBundle.getText("sat_cerrarCaja_popupCancelText");
			var dialog = new Dialog({
				title: titelStr,
				type: "Message",
				content: [
					new Label({
						text: textStr,
						labelFor: "submitDialogTextarea"
					}),
					new TextArea("submitDialogTextarea", {
						value: oModelGlobal.oData.EditarCaja.ObservacionesCajaEditar,
						width: "100%",
						placeholder: "Texto requerido.....",
						liveChange: function(oEvent) {
							var sText = oEvent.getParameter("value");
							var parent = oEvent.getSource()
								.getParent();
							parent.getBeginButton()
								.setEnabled(sText.length > 0);
						}
					})
				],
				beginButton: new Button({
					text: textStr_ok,
					press: function() {
						var sText = sap.ui.getCore()
							.byId("submitDialogTextarea")
							.getValue();

						oModelGlobal.setProperty("/EditarCaja/ObservacionesCajaEditar", sText);
						dialog.close();
					}
				}),
				endButton: new Button({
					text: textStr_cancel,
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

		onPendienteCheckChange: function (oEvent) {
			var bSelected = oEvent.getParameter("selected");
			oModelGlobal.setProperty("/EditarCaja/PendienteCajaEditar", bSelected);

		},
		/**
		 * pop-up de texto libre
		 */
		insertDialogMotivo: function(oEvent) {
			var oModelGlobal = sap.ui.getCore()
				.getModel();

			if (oModelGlobal.oData.EditarCaja.MotivoCajaEditar === undefined) {
				oModelGlobal.setProperty("/EditarCaja/MotivoCajaEditar", " ");

			}
			var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
			var titelStr= oResourceBundle.getText("sat_ModificarDatosCaja_motivo");
			var textStr= oResourceBundle.getText("sat_ModificarDatosCaja_popup_motivo_text");
			var textStr_ok= oResourceBundle.getText("sat_EscanearAnnadirComponenteToCaja_aceptar");
			var textStr_cancel= oResourceBundle.getText("sat_cerrarCaja_popupCancelText");
			var dialog = new Dialog({
				title: titelStr,
				type: "Message",
				content: [
					new Label({
						text: textStr,
						labelFor: "submitDialogTextarea"
					}),
					new TextArea("submitDialogTextarea", {
						value: oModelGlobal.oData.EditarCaja.MotivoCajaEditar,
						width: "100%",
						placeholder: "Texto requerido.....",
						liveChange: function(oEvent) {
							var sText = oEvent.getParameter("value");
							var parent = oEvent.getSource()
								.getParent();
							parent.getBeginButton()
								.setEnabled(sText.length > 0);
						}
					})
				],
				beginButton: new Button({
					text: textStr_ok,
					press: function() {
						var sText = sap.ui.getCore()
							.byId("submitDialogTextarea")
							.getValue();

						oModelGlobal.setProperty("/EditarCaja/MotivoCajaEditar", sText);
						dialog.close();
					}
				}),
				endButton: new Button({
					text: textStr_cancel,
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

		timeout: function (ms, promise) {
			return new Promise(function(resolve, reject) {
				setTimeout(function() {
					reject(new Error("timeout"))
				}, ms)
				promise.then(resolve, reject)
			})
		},

		/**
		 * pop-up ¿seguro quieres terminar?
		 */
		popUpSave: function(oEvent) {
			var oModelGlobal = sap.ui.getCore()
				.getModel();
			var that = this;
			var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
			var titelStr= oResourceBundle.getText("sat_imagegalery_popup_imgBorrar_title");
			var textStr= oResourceBundle.getText("sat_ModificarDatosCaja_popup_acutalizarDatos_text");
			var dialog = new Dialog({
				title: titelStr,
				type: "Message",
				content: new Text({
					text: textStr  + oModelGlobal.oData.EditarCaja.UMpCajaEditar+"?"
				}),
				endButton: new Button({
					text: "OK",
					press: function() {
						var oModelGlobal = sap.ui.getCore()
							.getModel();
						var pendiente = "";
						if (oModelGlobal.oData.EditarCaja.PendienteCajaEditar) {
							pendiente = "X";
						}
						var imprimir = "";
						if (oModelGlobal.oData.EditarCaja.ImprimirCajaEditar) {
							imprimir = "X";
						}

						//llamada odata
						var pushData = {};
						var header_xcsrf_token;
						var that = this;
						sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
						that.timeout(sap.ui.getCore().getModel().getProperty("/timeOutSecs"), fetch(sap.ui.getCore().getModel().oData.Ip)).then(function(response) {

							OData.request({
									requestUri: oModelGlobal.oData.Ip +"/sap/opu/odata/sap/ZQR002_SRV/",
									method: "GET",
									user: sap.ui.getCore().getModel().oData.SapUser,
									password:sap.ui.getCore().getModel().oData.SapPassword,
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
										requestUri: oModelGlobal.oData.Ip +"/sap/opu/odata/sap/ZQR002_SRV/CloseBoxSet?$filter= Caja eq '" + oModelGlobal.oData.EditarCaja.UMpCajaEditar +"' and Peso eq " + oModelGlobal.oData.EditarCaja.PesoCajaEditar +" and Pendiente eq '" + pendiente + "' and Motivo eq '" + oModelGlobal.oData.EditarCaja.MotivoCajaEditar +"' and Observaciones eq '" + oModelGlobal.oData.EditarCaja.ObservacionesCajaEditar + "' and Imprimir eq '" + imprimir +"'",
										method: "Get",
										data: pushData //JSON.stringify(pushData)
									};
									OData.request(request,
										function(data, oEvent) { //Success Callback
											sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
											var codError = data.results[0].LogNumber;
											if (codError !== "") {
												that.checkError(codError);
											}
											else{
												that.byId("button_TRIKI")
													.fireEvent("press");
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
		 * pop-up ¿seguro quieres terminar?
		 */
		salirSinGuardar: function(oEvent) {

			var that = this;
			var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
			var titelStr= oResourceBundle.getText("sat_ModificarDatosCaja_popup_salirSinGuardar_title");
			var textStr= oResourceBundle.getText("sat_ModificarDatosCaja_popup_salirSinGuardar_text");
			var siText= oResourceBundle.getText("sat_imageGallery_siText");
			var dialog = new Dialog({
				title: titelStr,
				type: "Message",
				content: new Text({
					text: textStr
				}),
				beginButton: new Button({
					text: siText,

					press: function() {


						var urlFetch =sap.ui.getCore().getModel().getProperty("/Ip") + "/sap/opu/odata/sap/ZCAUTILITIES_SRV" ;
						this.timeout(sap.ui.getCore().getModel().getProperty("/timeOutSecs"), fetch(urlFetch)).then(function(response) {
							that.byId("button_TRIKI").fireEvent("press");
						}).catch( err => {
							console.log('error');
							// var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
							// var titleStr= oResourceBundle.getText("sharepointErrorConection");
							// sap.m.MessageToast.show(titleStr);
							const message = 'Error: ' + err
              				sap.m.MessageToast.show(message);
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
						});
						dialog.close();

					}
				}),
				endButton: new Button({
					text: "NO",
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
						password:sap.ui.getCore().getModel().oData.SapPassword,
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
		 *@memberOf SAT.controller.introducir_peso
		 */
		action: function(oEvent) {
			var that = this;
			var eventBus = sap.ui.getCore().getEventBus();
			eventBus.publish("DetailChannelListaCajas", "NavigateEventListaCajas", sap.ui.getCore()
				.getModel());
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
		},
		insertCarjaCerradaCorrectamente: function(oEvent) {
			var that = this;
			var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
			var titelStr= oResourceBundle.getText("sat_imagegalery_popup_imgBorrar_title");
			var textStr= oResourceBundle.getText("sat_CerrarCaja_popup_cajaCerrada_text");
			var dialog = new Dialog({
				title: titelStr,
				type: "Message",
				content: new Text({
					text: textStr
				}),
				beginButton: new Button({
					text: "OK",

					press: function() {
						dialog.close();
						that.byId("button_TRIKI")
							.fireEvent("press");

					}
				}),
				afterClose: function() {
					dialog.destroy();
				}
			});
			dialog.open();
		}

	});
	return StepInputController;
});
