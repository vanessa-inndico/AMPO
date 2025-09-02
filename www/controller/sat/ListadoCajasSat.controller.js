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
	'sap/ui/model/Filter'
], function(Controller, JSONModel, ODataModel, Button, Dialog, Text, Input, Label, MessageToast, TextArea, Filter) {

	"use strict";
	var CController = Controller.extend("SAT.controller.sat.ListadoCajasSat", {
		/**
		 * Called when a controller is instantiated and its View controls (if available) are already created.
		 * Can be used to modify the View before it is displayed, to bind event handlers and do other one-time initialization.
		 * @memberOf SAT.view.ListadoCajasSat
		 */
		onInit: function(evt) {

			this.byId("page").setModel(sap.ui.getCore().getModel());
			this.onDataReceived();
		},

		onBeforeRendering: function() {
			var eventBus = sap.ui.getCore()
				.getEventBus();

			// 1. ChannelName, 2. EventName, 3. Function to be executed, 4. Listener
			eventBus.subscribe("DetailChannelListaCajas", "NavigateEventListaCajas", this.onDataReceived, this);
			eventBus.subscribe("DetailChannelListaDeCajas", "NavigateEventListaDeCajas", this.callOdataObtenerDatosCajaFromObtemerPeso, this);

			// this.onDataReceived();
		},
		timeout: function (ms, promise) {
			return new Promise(function(resolve, reject) {
				setTimeout(function() {
					reject(new Error("timeout"))
				}, ms)
				promise.then(resolve, reject)
			})
		},

		onDataReceived: function() {
			document.activeElement.blur();

			var oModelGlobal = sap.ui.getCore()
				.getModel();
			var pushData = {
				"LogNumber": "",
				"Cajas": [{}]
			};
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
			var that = this;
			var header_xcsrf_token;
			that.timeout(sap.ui.getCore().getModel().getProperty("/timeOutSecs"), fetch(sap.ui.getCore().getModel().oData.Ip)).then(function(response) {

				OData.request({
						requestUri:  oModelGlobal.oData.Ip +"/sap/opu/odata/sap/ZQR002_SRV/",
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
							requestUri:  oModelGlobal.oData.Ip +"/sap/opu/odata/sap/ZQR002_SRV/ListBoxHeaderSet",
							method: "POST",

							data: pushData //JSON.stringify(pushData)
						};
						OData.request(request,
							function(data, oEvent) { //Success Callback
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
								var codError = data.LogNumber;
								if (codError !== "") {
									that.checkError(codError);
								} else {
									// Logica con los datos
									var oModelGlobal = sap.ui.getCore()
										.getModel();
									oModelGlobal.setProperty("/ListaCajas/CajaDeCajasId", data.Caja);
									oModelGlobal.setProperty("/ListaCajas/Cajas", data.Cajas.results);

									var cajaCompleta = oModelGlobal.getProperty("/ListaCajas/Cajas");
									for (var cajaActual = 0; cajaActual < cajaCompleta.length; cajaActual++) {
										var pedidoStr = "Pedido: ";
										if(sap.ui.getCore().getModel().getProperty("/Language") === "EN" ){
											pedidoStr = "Order: ";
										}
										var descripcion = pedidoStr + cajaCompleta[cajaActual].DocPedido +"\n" + "Kit: " + parseInt(cajaCompleta[cajaActual].Kit);
										cajaCompleta[cajaActual].descripcion = descripcion;
									}
									oModelGlobal.setProperty("/ListaCajas/Cajas", cajaCompleta);

									that.getView().byId("ListCaja").setModel(oModelGlobal);

									//that.getView().setModel(oModelGlobal);
									// rellenar lista de cajas y info de caja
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
		onSearch: function(oEvt) {

			// add filter for search
			var aFilters = [];
			var sQuery = oEvt.getSource()
				.getValue();
			if (sQuery && sQuery.length > 0) {
				var filter = new Filter("Caja", sap.ui.model.FilterOperator.Contains, sQuery);
				aFilters.push(filter);
			}

			// update list binding
			var list = this.byId("ListCaja");
			var binding = list.getBinding("items");
			binding.filter(aFilters, "Application");
		},
		onListItemPress: function(oEvent) {
			var selectedCajaCod = "" + oEvent.getSource()
				.mProperties.title.split(": ")[1];
			var oModelGlobal = sap.ui.getCore()
				.getModel();
			oModelGlobal.setProperty("/ListaCajas/CajaSelected/codCajaSelected", selectedCajaCod);

			this.callOdataObtenerDatosCaja(selectedCajaCod);
		},
		callOdataObtenerDatosCajaFromObtemerPeso:function(){
			var oModelGlobal = sap.ui.getCore()
				.getModel();
			var caja = oModelGlobal.oData.CajaCompleta.UnidadManipulacion;
			this.callOdataObtenerDatosCaja(caja);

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

								var oModelGlobal = sap.ui.getCore()
									.getModel();
								oModelGlobal.setProperty("/CajaCompleta", data);
								//jon_19feb
								oModelGlobal.setProperty("/CajaCompleta/numImg", 0);
								// si la caja esta abierta el titulo de la view nuevaCaja tiene que ser "nueva caja" sino "Visualizar caja"
								if(data.Cerrada === 'X'){
									oModelGlobal.setProperty("/NuevaCajaCheck", false);
								}else{
									oModelGlobal.setProperty("/NuevaCajaCheck", true);
								}
								oModelGlobal.setProperty("/BackToListaCajas", true);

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

		onItemClose: function(oEvent) {
			var oItem = oEvent.getSource(),
				oList = oItem.getParent();
			oList.removeItem(oItem);
			MessageToast.show("Caja eliminada");
		},

		goBack: function(oEvent) {
			var that=this;
			var urlFetch =sap.ui.getCore().getModel().getProperty("/Ip") + "/sap/opu/odata/sap/ZCAUTILITIES_SRV" ;
			this.timeout(sap.ui.getCore().getModel().getProperty("/timeOutSecs"), fetch(urlFetch)).then(function(response) {

				that.byId("button_toInitial_triki").fireEvent("press");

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
		 /**
		 *@memberOf SAT.controller.ListadoCajasSat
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
			if(selectedButton ==="button0_trikiToNuevaCaja") {
				//eventBus.publish("MainDetailChannelInformacionCaja", "onNavigateEventInformacionCaja", sap.ui.getCore().getModel());
				eventBus.publish("MainDetailChannelNuevaCaja", "onNavigateEventNuevaCaja", sap.ui.getCore().getModel());
			}
			if(selectedButton ==="buttonScaner") {
				//eventBus.publish("MainDetailChannelInformacionCaja", "onNavigateEventInformacionCaja", sap.ui.getCore().getModel());
				eventBus.publish("MainDetailChannelEscanearEditarCaja", "onNavigateEventEscanearEditarCaja", sap.ui.getCore().getModel());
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
