sap.ui.define(["sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/odata/v2/ODataModel",
	"sap/m/Button",
	"sap/m/Dialog",
	"sap/m/Text",
	"sap/m/Input",
	"sap/m/Label",
	"sap/m/MessageToast",
	"sap/m/TextArea",
	"model/formatter"

], function (Controller, JSONModel, oData, Button, Dialog, Text, Input, Label, MessageToast, TextArea, formatter) {
	"use strict";

	return Controller.extend("Expediciones.controller.ListadoCajas", {

		formatter: formatter,

		onInit: function () {
			this.byId("page").setModel(sap.ui.getCore().getModel());

		},

		onBeforeRendering: function () {

			var eventBus = sap.ui.getCore()
				.getEventBus();
			eventBus.subscribe("canalListadoCajas", "navegarListaCajas", this.onDataReceived, this);

			var eventBusBusqueda = sap.ui.getCore()
				.getEventBus();
			eventBusBusqueda.subscribe("CanalBusqueda", "NavegarBusqeda", this.buscaCajas, this);

			//BeginOf JPacheco. 15.09.2023. 23APP045: Se elimina la funcionalidad de buscar cajas abiertas y directamente se propone la pantalla de filtros
			var eventBusPrinc = sap.ui.getCore().getEventBus();
			//EndOf JPacheco. 15.09.2023. 23APP045: Se elimina la funcionalidad de buscar cajas abiertas y directamente se propone la pantalla de filtros
			//BeginOf JPacheco. 15.09.2023. 23APP045: Se elimina la funcionalidad de buscar cajas abiertas y directamente se propone la pantalla de filtros
			eventBusPrinc.subscribe("MenuPrincipal", "navegarFiltroDesdesPrincipal", this.irBuscarCaja, this);
			//EndnOf JPacheco. 15.09.2023. 23APP045: Se elimina la funcionalidad de buscar cajas abiertas y directamente se propone la pantalla de filtros

			this.onDataReceived("canalListadoCajas", "navegarListaCajas", sap.ui.getCore().getModel());

		},
		irBuscarCaja: function (canal, evento, modeloBusqueda) {
			this.getView().byId("listaCajas").setModel(sap.ui.getCore().getModel());
			this.getView().byId("buttonBuscar").fireEvent("press");
		},

		timeout: function (ms, promise) {
		  return new Promise(function(resolve, reject) {
			setTimeout(function() {
			  reject(new Error("timeout"))
			}, ms)
			promise.then(resolve, reject)
		  })
		},

		//Funcion para redirigir a la pantalla adecuada en función del estado de la caja que elegimos.
		//Hay que pasar por el oData de recuperar informacion de UMp para ver si lo que contiene la caja son vávulas o KITS SAT
		onListItemPress: function (evento) {

			var that = this;

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var errorServer = oResourceBundle.getText("error_connection_server");

			var boxEmpty = oResourceBundle.getText("list_box_empty");

			var ump = this.getView().byId("listaCajas").getModel().getProperty(evento.oSource.getBindingContext().sPath).Ump;
			var priority = evento.oSource.mProperties.priority;

			if (priority === "Low") {
				sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
				//inicio llamada odata
				var url = sap.ui.getCore().getModel().oData.Ip;
               
            this.timeout(5000, fetch(url)).then(function(response) {
			  // process response
			//}).catch(function(error) {
			  // might be a timeout error
			//})
              
			//this.comprobarConexion(url, 0, 1000).then( image => {
			    console.log('Conexión con server SAP establecida.');
				OData.request({
						requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/SAP/ZQR003_SRV/",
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
						var header_xcsrf_token = response.headers['x-csrf-token'];

						var pushdata = {
							"Ump": ump,
							"OD8UMpIntSet": []
						};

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
								"X-CSRF-token": header_xcsrf_token,
								"sap-client": sap.ui.getCore().getModel().oData.client
							},
							requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/SAP/ZQR003_SRV/OD8InfTotUMpSet",
							method: "POST",
							data: pushdata //JSON.stringify(pushData)
						};
						OData.request(request,
							function (data, oEvent) { //Success Callback
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
								if (parseFloat(data.Lognumber) === 0) {
									that.checkError(data.Lognumber);

								}
								if (data.OD8UMpIntSet.results[0] !== undefined) {

									if (data.OD8UMpIntSet.results[0].Valvula === "") {
										sap.ui.getCore().getModel().setProperty("/cajaAVisualizar", data);
										console.log('if: ', {data})
										that.getView().byId("buttonGoSAT").fireEvent("press");
									} else {

										sap.ui.getCore().getModel().setProperty("/cajaAVisualizar", data);
										console.log('else: ', {data})
										sap.ui.getCore().getModel().setProperty("/cajaAVisualizar/OD8UMpIntSet/results/0/saltoLinea", "\n");
										that.getView().byId("buttonGoValvulas").fireEvent("press");

									}
								} else {
									sap.m.MessageToast.show(boxEmpty);
								}
							},
							function (err) {
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
								oGlobalBusyDialog.close();
								//Error Callback:
							});
					},
					function (err) {
						sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
						oGlobalBusyDialog.close();
						//Error Callback:
					})}).catch( err => {
			    console.log('error');
			    sap.m.MessageToast.show(errorServer);
			    sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});
					//fin llamada odata

			} else if (priority = "High") {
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
						requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/SAP/ZQR003_SRV/",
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
						var header_xcsrf_token = response.headers['x-csrf-token'];

						var pushdata = {
							"Ump": ump,
							"OD8UMpIntSet": []
						};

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
								"X-CSRF-token": header_xcsrf_token,
								"sap-client": sap.ui.getCore().getModel().oData.client
							},
							requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/SAP/ZQR003_SRV/OD8InfTotUMpSet",
							method: "POST",
							data: pushdata //JSON.stringify(pushData)
						};
						OData.request(request,
							function (data, oEvent) { //Success Callback
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
								sap.ui.getCore().getModel().setProperty("/cajaAVisualizar", data);
								console.log('SEGUNDO REQUEST: ', {data})

								if (parseFloat(data.Lognumber) === 0) {
									that.checkError(data.Lognumber);

								}
								if (data.OD8UMpIntSet.results[0] !== undefined) {

									if (data.OD8UMpIntSet.results[0].Valvula === "") {

										sap.ui.getCore().getModel().setProperty("/cajaVisualizarSAT", data);
										that.getView().byId("buttonVisualizarSAT").fireEvent("press");


									} else {
										sap.ui.getCore().getModel().setProperty("/cajaVisualizarValvula", data);
										that.getView().byId("buttonVisualizarValvula").fireEvent("press");

									}
								} else {
									sap.m.MessageToast.show(boxEmpty);
								}
							},
							function (err) {
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
								oGlobalBusyDialog.close();
								//Error Callback:
							});
					},
					function (err) {
						sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
						oGlobalBusyDialog.close();
						//Error Callback:
					})}).catch( err => {
			    console.log('error');
			    sap.m.MessageToast.show(errorServer);
			    sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});
				//FIN LLAMADA ODATA

			}

		},

		buscaCajas: function (canal, evento, modeloBusqueda) {

			this.getView().byId("listaCajas").setModel(sap.ui.getCore().getModel());


			if(sap.ui.getCore().getModel().getProperty("/busquedaScan") == true){
				//meter aqui código para lanzarel evento listItemPress. Con esto teóricamente llegamos a visualizar la caja que escaneamos.
				//sap.m.MessageToast.show("Lanzar evento listItemPress");

				var idItem = this.getView().byId("listaCajas").getAggregation("items")[0].sId;
				this.getView().byId(idItem).fireEvent("press");
			}

		},

		onDataReceived: function () {

			var oGlobalBusyDialog = new sap.m.BusyDialog();
			oGlobalBusyDialog.open();

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var errorServer = oResourceBundle.getText("error_connection_server");

			var that = this;

			sap.ui.getCore().getModel().setProperty("/DesdeLista", true);
			sap.ui.getCore().getModel().setProperty("/desembaladoEnCajaNueva", false);


			// var oData = {
			// 	"ListadoCajas": {
			// 		"CajasVector": {
			// 			"Entrega": sap.ui.getCore().getModel().oData.ListadoCajas.CajasVector.Entrega,
			// 			"Pedido": sap.ui.getCore().getModel().oData.ListadoCajas.CajasVector.Pedido,
			// 			"PosPed": sap.ui.getCore().getModel().oData.ListadoCajas.CajasVector.PosPed,
			// 			"Valvula": sap.ui.getCore().getModel().oData.ListadoCajas.CajasVector.Valvula,
			// 			"Ump": sap.ui.getCore().getModel().oData.ListadoCajas.CajasVectorUmp
			// 		}
			// 	}
			// };
			// var oModel = new JSONModel(oData);

			if (sap.ui.getCore().getModel().getProperty("/listaCajas") !== undefined ){

				that.getView().byId("listaCajas").setModel(sap.ui.getCore().getModel());
				oGlobalBusyDialog.close();

			} else {

			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
			//INICIO LLAMADA ODATA
			var url = sap.ui.getCore().getModel().oData.Ip;

			//23APP045: 27.09.2023. Vamos a obtener info de los filtros creados previamente y a pasarlos al oData
			var filtroPedido = "";
			var filtroPosicion = "";
			var filtroValvula = "";
			var filtroEntrega = "";
			var filtroUmp = "";

			filtroPedido   = sap.ui.getCore().getModel().getProperty("/BuscarCajaFiltros/filtroPedido");
			filtroPosicion = sap.ui.getCore().getModel().getProperty("/BuscarCajaFiltros/filtroPosicion");
			filtroValvula  = sap.ui.getCore().getModel().getProperty("/BuscarCajaFiltros/filtroValvula");
			filtroEntrega  = sap.ui.getCore().getModel().getProperty("/BuscarCajaFiltros/filtroEntrega");
			filtroUmp      = sap.ui.getCore().getModel().getProperty("/BuscarCajaFiltros/filtroUmp");
			//23APP045: 27.09.2023. Vamos a obtener info de los filtros creados previamente y a pasarlos al oData
              
            this.timeout(5000, fetch(url)).then(function(response) {
			  // process response
			//}).catch(function(error) {
			  // might be a timeout error
			//})
              
			//this.comprobarConexion(url, 0, 1000).then( image => {
			    console.log('Conexión con server SAP establecida.');
				OData.request({
						requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/",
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
						var header_xcsrf_token = response.headers['x-csrf-token'];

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
							//23APP045: 27.09.2023. Reemplazamos por request con info de los filtros
							//requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD7ReportUMpSet",
							//method: "GET"
							requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD7ReportUMpSet?$filter=Entrega eq '" + filtroEntrega + "' and Pedido eq '" +
									    filtroPedido + "' and PosPed eq '" + filtroPosicion + "' and Valvula eq '" + filtroValvula + "' and Ump eq '" + filtroUmp +
										"' &$format=json",
							//23APP045: 27.09.2023. Reemplazamos por request con info de los filtros
						};
						OData.request(request,
							function (data, oEvent) { //Success Callback
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

								var codError = data.results[0].Lognumber;
								if (codError !== "") {
									that.checkError(codError);
								} else {
									sap.ui.getCore().getModel().setProperty("/listaCajas", data.results);

									that.getView().byId("listaCajas").setModel(sap.ui.getCore().getModel());
									oGlobalBusyDialog.close();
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

					})}).catch( err => {
			    console.log('error');
			    sap.m.MessageToast.show(errorServer);
			    sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});
					//FIN LLAMADA ODATA
			}
		},

		recargarDatos: function (oEvent) {

			var oGlobalBusyDialog = new sap.m.BusyDialog();
			oGlobalBusyDialog.open();

			sap.ui.getCore().getModel().setProperty("/listaCajas", undefined);

			this.onDataReceived();
			oGlobalBusyDialog.close();

		},

		checkError: function (codError) {

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var errorServer = oResourceBundle.getText("error_connection_server");
			var userCorrect = oResourceBundle.getText("list_box_user");
			var confirm = oResourceBundle.getText("images_confirm");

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
					requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZCAUTILITIES_SRV/",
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
						requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZCAUTILITIES_SRV/GetLogErrorSet?$filter=LogNumber '" + codError +
							"'",
						method: "GET",

						data: pushData //JSON.stringify(pushData)
					};
					OData.request(request,
						function (data, oEvent) { //Success Callback
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							var codError = data.results[0].LogNumber;
							if (data.results[0] !== undefined) {
								stringMostrar = data.results[0].Mensaje;
							} else if (codError === "") {
								stringMostrar = userCorrect;
							}
							var dialog = new Dialog({
								title: confirm,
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
								}
							});
							dialog.open();
						},
						function (err) {
							//Error Callback:
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

						});
				},
				function (err) {
					//Error Callback:
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

				})}).catch( err => {
			    console.log('error');
			    sap.m.MessageToast.show(errorServer);
			    sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});
			//FIN LLAMADA ODATA
		},

		action: function (oEvent) {
			var that = this;
			var actionParameters = JSON.parse(oEvent.getSource().data("wiring").replace(/'/g, "\""));

			if (oEvent !== undefined) {
				var eventBus = sap.ui.getCore().getEventBus();

				if (oEvent.mParameters.id.indexOf("buttonGoSAT") !== -1) {

					eventBus.publish("pasoANuevaCajaSAT", "eventoPasoANuevaCajaSAT", sap.ui.getCore().getModel());
				} else if (oEvent.mParameters.id.indexOf("buttonGoValvulas") !== -1) {

					eventBus.publish("aValvula", "eventAValvula", sap.ui.getCore().getModel());
				}
					// else if (oEvent.mParameters.id.indexOf("buttonBuscar") !== -1) {

					// 	eventBus.publish("pasoABusqueda", "eventoPasoABusqueda", sap.ui.getCore().getModel());
				// } 
				else if (oEvent.mParameters.id.indexOf("buttonVisualizarValvula") !== -1) {

					eventBus.publish("canalVerCerradaValvula", "navegarVerCerradaValvula", sap.ui.getCore().getModel());
				} else if (oEvent.mParameters.id.indexOf("buttonVisualizarSAT") !== -1) {

					eventBus.publish("canalVerCerradaSAT", "navegarVerCerradaSAT", sap.ui.getCore().getModel());
				}else if (oEvent.mParameters.id.indexOf("buttonBuscar") !== -1) {

					eventBus.publish("MainDetailChannelBuscarCaja", "onNavigateEventBuscarCaja", sap.ui.getCore().getModel());
				}
				

			}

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
