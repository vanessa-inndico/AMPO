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
	var StepInputController = Controller.extend("SAT.controller.sat.CerrarCajaSat", {
		/**
		 * Antes de cargar la vista se llama al metodo scan para que se incie el scaner.
		 */
		onInit: function() {
			this.loadData();
			this.byId("page").setModel(sap.ui.getCore().getModel());
		},
		/**
		 *  En funcion del evento, esto es de que view venga, se llama a un metodo u a otro. Se ejecuta antes de renderizar la viewactual
		 */
		onBeforeRendering: function() {
			var eventBus = sap.ui.getCore()
				.getEventBus();

			// 1. ChannelName, 2. EventName, 3. Function to be executed, 4. Listener
			eventBus.subscribe("DetailChannelCerrarCajaSat", "NavigateEventCerrarCajaSat", this.loadData, this);
		},
		/**
		 *  Carga los datos en la vista
		 */
		loadData: function() {
			var that = this;
			var oModelGlobal = sap.ui.getCore()
				.getModel();

			this.byId("cajaLabel").setText(oModelGlobal.oData.CajaCompleta.UnidadManipulacion);
			if(oModelGlobal.oData.CajaCompleta.PesoCaja !== undefined){
				that.byId("StepInput").setValue(oModelGlobal.oData.CajaCompleta.PesoCaja);
				oModelGlobal.setProperty("/CajaCompleta/PesoCajaUpdated", oModelGlobal.oData.CajaCompleta.PesoCaja);

			}else {
				that.byId("StepInput").mProperties.value = "0";
			}

			oModelGlobal.setProperty("/CajaCompleta/sumaPesoComponentes", oModelGlobal.oData.CajaCompleta.PesoCaja);

			var pendiente = oModelGlobal.oData.CajaCompleta.Pendiente;
			if(pendiente === 'X'){
				that.byId("box_pendienteCheck").setSelected(true);
			}else{
				that.byId("box_pendienteCheck").setSelected(false);
			}



			//	motivo
			sap.ui.getCore().getModel().setProperty("/CajaCompleta/MotivoUpdated", sap.ui.getCore().getModel().oData.CajaCompleta.Motivo);
			//Observaciones
			sap.ui.getCore().getModel().setProperty("/CajaCompleta/ObservacionesUpdated", sap.ui.getCore().getModel().oData.CajaCompleta.Observaciones);



		},
		/**
		 *  Muestra un mensaje para que el usuario visualize que el peso ha cambiado
		 */
		onChange: function(oEvent) {
			var oModelGlobal = sap.ui.getCore().getModel();
			oModelGlobal.setProperty("/CajaCompleta/PesoCajaUpdated", oEvent.getParameter("value"));
			MessageToast.show("Peso de la caja cambiado a '" + oEvent.getParameter("value") + "' Kg");
		},
		/**
		 * pop-up de texto libre del campo observaciones
		 */
		insertDialog: function(oEvent) {
			if(sap.ui.getCore().getModel().oData.CajaCompleta.ObservacionesUpdated){
				sap.ui.getCore().getModel().setProperty("/CajaCompleta/ObservacionesUpdated","" );
			}
			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			var strTitle= oResourceBundle.getText("sat_CerrarCaja_popup_Observaciones_title");
			var strText= oResourceBundle.getText("sat_CerrarCaja_popup_Observaciones_text");
			var siText= oResourceBundle.getText("sat_imageGallery_siText");
			var textStr_cancel= oResourceBundle.getText("sat_cerrarCaja_popupCancelText");
			var dialog = new Dialog({
				title: strTitle,
				type: "Message",
				content: [
					new Label({
						text: strText,
						labelFor: "submitDialogTextarea"
					}),
					new TextArea("submitDialogTextarea", {
						value: sap.ui.getCore().getModel().oData.CajaCompleta.ObservacionesUpdated,
						width: "100%",
						liveChange: function(oEvent) {
							var sText = oEvent.getParameter("value");
							sap.ui.getCore().getModel().setProperty("/CajaCompleta/ObservacionesUpdated",sText );
							var parent = oEvent.getSource()
								.getParent();
							parent.getBeginButton()
								.setEnabled(sText.length > 0);
						},
						placeholder: "Observaciones....."
					})
				],
				beginButton: new Button({
					text: siText,
					enabled: false,
					press: function() {
						var sText = sap.ui.getCore()
							.byId("submitDialogTextarea")
							.getValue();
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
		/**
		 * pop-up de texto libre Motivo
		 */
		insertDialogMotivo: function(oEvent) {
			if(sap.ui.getCore().getModel().oData.CajaCompleta.MotivoUpdated){
				sap.ui.getCore().getModel().setProperty("/CajaCompleta/MotivoUpdated","" );
			}
			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			var strTitle= oResourceBundle.getText("sat_CerrarCaja_popup_Motivo_title");
			var strText= oResourceBundle.getText("sat_CerrarCaja_popup_Observaciones_text");
			var siText= oResourceBundle.getText("sat_imageGallery_siText");
			var cancelarText= oResourceBundle.getText("sat_cerrarCaja_popupCancelText");
			var dialog = new Dialog({
				title: strTitle,
				type: "Message",
				content: [
					new Label({
						text: strText,
						labelFor: "submitDialogTextarea"
					}),
					new TextArea("submitDialogTextarea", {
						value: sap.ui.getCore().getModel().oData.CajaCompleta.MotivoUpdated,
						width: "100%",
						liveChange: function(oEvent) {
							var sText = oEvent.getParameter("value");
							sap.ui.getCore().getModel().setProperty("/CajaCompleta/MotivoUpdated",sText );
							var parent = oEvent.getSource()
								.getParent();
							parent.getBeginButton()
								.setEnabled(sText.length > 0);
						},
						placeholder: "....."
					})
				],
				beginButton: new Button({
					text: siText,
					enabled: false,
					press: function() {
						var sText = sap.ui.getCore()
							.byId("submitDialogTextarea")
							.getValue();
						dialog.close();
					}
				}),
				endButton: new Button({
					text: cancelarText,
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
		 * pop-up ¿seguro quieres terminar?
		 */
		popUpTerminar: function(oEvent) {
			var oModelGlobal = sap.ui.getCore().getModel();

			if(this.byId("StepInput").mProperties.value < parseFloat(oModelGlobal.oData.CajaCompleta.sumaPesoComponentes)){

				MessageToast.show("El peso de la caja no puede ser inferior a la suma de los pesos de sus componentes");

			}else {
				var that = this;
				var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
				var strTitle= oResourceBundle.getText("sat_CerrarCaja_popup_cerrarCaja_title");
				var strText= oResourceBundle.getText("sat_CerrarCaja_popup_cerrarCaja_text");
				var siText= oResourceBundle.getText("sat_imageGallery_siText");
				var dialog = new Dialog({
					title: strTitle,
					type: "Message",
					content: new Text({
						text: strText
					}),
					beginButton: new Button({
						text: siText,

						press: function () {
							dialog.close();
							that.callOdata();
						}
					}),
					endButton: new Button({
						text: "No",
						press: function () {
							dialog.close();

						}
					}),
					afterClose: function () {
						dialog.destroy();
					}
				});
				dialog.open();
			}
		},
		/**
		 * llama al doata "ZQR002_SRV/CloseBoxSet"
		 */
		callOdata: function() {
			var oModelGlobal = sap.ui.getCore()
				.getModel();

			var UMpCaja = oModelGlobal.oData.CajaCompleta.UnidadManipulacion;
			var pesoCaja = oModelGlobal.oData.CajaCompleta.PesoCajaUpdated ;

			var pendienteBool = this.byId("box_pendienteCheck").getSelected();
			var pendiente ="";
			if(pendienteBool){
				pendiente = "X";
			}
			var motivo = oModelGlobal.oData.CajaCompleta.MotivoUpdated;
			var observacion = oModelGlobal.oData.CajaCompleta.ObservacionesUpdated;
			var imprimir = '';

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
							requestUri: oModelGlobal.oData.Ip +"/sap/opu/odata/sap/ZQR002_SRV/CloseBoxSet?$filter= Caja eq '"+
								UMpCaja+"' and Peso eq "+pesoCaja+" and Pendiente eq '"+pendiente+"' and Motivo eq '"+motivo+
								"' and Observaciones eq '"+observacion+"' and Imprimir eq '"+imprimir+"'",
							method: "Get",
							data: pushData //JSON.stringify(pushData)
						};
						OData.request(request,
							function(data, oEvent) { //Success Callback
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
								var codError = data.results[0].LogNumber;
								if (codError !== "") {
									that.checkError(codError);
								}else {
									that.insertCarjaCerradaCorrectamente(oEvent);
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

			//fin llamada odata
		},
		/**
		 * pop-up informativo que indica que la caja se ha cerrado correctamente
		 */
		insertCarjaCerradaCorrectamente: function(oEvent) {
			var that = this;
			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			var strTitle= oResourceBundle.getText("sat_CerrarCaja_popup_cajaCerrada_title");
			var strText= oResourceBundle.getText("sat_CerrarCaja_popup_cajaCerrada_text");
			var dialog = new Dialog({
				title: strTitle,
				type: "Message",
				content: new Text({
					text: strText
				}),
				beginButton: new Button({
					text: "OK",

					press: function() {
						dialog.close();
						that.byId("button_toListadoCajasSat").fireEvent("press");
					}
				}),
				afterClose: function() {
					dialog.destroy();
				}
			});
			dialog.open();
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
		 *  Vuelve a la view previa si se dispone de conexiona  internet
		 */
		goBack: function(oEvent) {
			var that = this;
			var urlFetch =sap.ui.getCore().getModel().getProperty("/Ip") + "/sap/opu/odata/sap/ZCAUTILITIES_SRV" ;
			this.timeout(sap.ui.getCore().getModel().getProperty("/timeOutSecs"), fetch(urlFetch)).then(function(response) {

				that.action(oEvent);

			}).catch( err => {
				console.log('error');
				var oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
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
			//eventBus.publish("MainDetailChannelModificarDatosCaja", "onNavigateEventModificarDatosCaja", sap.ui.getCore().getModel());
			var selectedButton = oEvent.mParameters.id.substring(
				oEvent.mParameters.id.lastIndexOf("--button") + 2,
				oEvent.mParameters.id.length
			);
			if(selectedButton ==="button0_goBack") {
				//eventBus.publish("MainDetailChannelInformacionCaja", "onNavigateEventInformacionCaja", sap.ui.getCore().getModel());
				eventBus.publish("MainDetailChannelNuevaCaja", "onNavigateEventNuevaCaja", sap.ui.getCore().getModel());
			}else if(selectedButton ==="button_toListadoCajasSat") {
				//eventBus.publish("MainDetailChannelInformacionCaja", "onNavigateEventInformacionCaja", sap.ui.getCore().getModel());
				eventBus.publish("DetailChannelListaCajas", "NavigateEventListaCajas", sap.ui.getCore().getModel());
			}
			// else if(selectedButton ==="button_camera") {
			// 	var eventBus = sap.ui.getCore().getEventBus();
			// 	eventBus.publish("DetailChannelimageGallery", "NavigateEventimageGallery", sap.ui.getCore().getModel());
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
	return StepInputController;
});
