sap.ui.define(["sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/odata/v2/ODataModel",
	"sap/m/Button",
	"sap/m/Dialog",
	"sap/m/Text",
	"sap/m/Input",
	"sap/m/Label",
	"sap/m/MessageToast",
	"sap/m/TextArea"

], function (Controller, JSONModel, oData, Button, Dialog, Text, Input, Label, MessageToast, TextArea) {
	"use strict";

	return Controller.extend("SAT.controller.expediciones.MenuPrincipal", {
		onInit: function () {
			this.byId("page").setModel(sap.ui.getCore().getModel());
			this.initModel();
		},
		nuevaCaja: function (codError) {

			//  pushData es un vector donde se meten mas adelante los campos de entrada en el caso de que se haga un POST
			var pushData = {};
			var header_xcsrf_token;
			var that = this;
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
			//INICIO LLAMADA ODATA
			var url = sap.ui.getCore().getModel().oData.Ip;
              
			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var errorServer = oResourceBundle.getText("error_connection_server");

            this.timeout(5000, fetch(url)).then(function(response) {
			  // process response
			//}).catch(function(error) {
			  // might be a timeout error
			//})
              
			//this.comprobarConexion(url, 0, 1000).then( image => {
			    console.log('Conexión con server SAP establecida.');
			OData.request({
					// cambiar el link por el que haga falta. la parte inicial del link que este en el diseño tecnico (word)
					requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/",
					// des aqui no cambiar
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
							"sap-client": sap.ui.getCore().getModel().oData.client

						}, // hasta aqui no cambiar

						// Link + filtros (se ilcuyen en el link)
						requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD1GetEmbProvSet",
						// method: GET or POST
						method: "GET",
						//  pushData es un vector que se incializa arriba y es donde ha que meter los campos de entrada en el caso de que se haga un POST
						data: pushData //JSON.stringify(pushData)
					};
					OData.request(request,
						function (data, oEvent) { //Success Callback
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							// Los datos que te devuelve el oData estan en data.results[0].
							// por ejemplo: data.results[0].LogNumber o data.results[0].Mensaje
							// Y aqui se escribe la logica que se tiene que hacer cuando se reciban los datos
							// normalmente es gardar es dato en el modelo y cambiar de vista. O puede ser mostrar esta info por pantalla. O ...etc
							sap.ui.getCore().getModel().setProperty("/CajaNueva/Proveedoresvector",  data.results);
							//this.getView().setModel(oModelGlobal);
							that.byId("button_goElegirCaja")
								.fireEvent("press");

						},
						function (err) {
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							//Error Callback:
						});
				},
				function (err) {
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
					//Error Callback:
				})}).catch( err => {
			    console.log('error');
			    sap.m.MessageToast.show(errorServer);
			    sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});
			//FIN LLAMADA ODATA
		},
		onBeforeRendering: function() {
			var eventBus = sap.ui.getCore()
				.getEventBus();

			// 1. ChannelName, 2. EventName, 3. Function to be executed, 4. Listener
			//eventBus.subscribe("MainDetailChannelEscanearRecepcion", "onNavigateEventEscanearRecepcion", this.scan, this);
			eventBus.subscribe("DetailChannelExpediciones", "NavigateEventExpediciones", this.initModel, this);

		},

		timeout: function (ms, promise) {
		  return new Promise(function(resolve, reject) {
			setTimeout(function() {
			  reject(new Error("timeout"))
			}, ms)
			promise.then(resolve, reject)
		  })
		},

		listadoCajas: function (event) {

			var that = this;

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var errorServer = oResourceBundle.getText("error_connection_server");

			var oGlobalBusyDialog = new sap.m.BusyDialog();
			oGlobalBusyDialog.open();
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
			var url = sap.ui.getCore().getModel().oData.Ip;
               
            this.timeout(5000, fetch(url)).then(function(response) {
			  // process response
			//}).catch(function(error) {
			  // might be a timeout error
			//})
              
			//this.comprobarConexion(url, 0, 1000).then( image => {
			    console.log('Conexión con server SAP establecida.');
			//INICIO LLAMADA ODATA
			//Voy a meter aquí el oData que carga los datos de la lista, si lo carga paso a la lista, sino alert en el timeout.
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
						requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD7ReportUMpSet",
						method: "GET"
					};
					OData.request(request,
						function (data, oEvent) { //Success Callback
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

							var codError = data.results[0].Lognumber;
							if (codError !== "") {
								that.checkError(codError);
							} else {
								that.getView().byId("button_goReporteCajas").fireEvent("press");
								oGlobalBusyDialog.close();
							}
						},
						function (err) {
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

						});
				},
				function(err){
					sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

					oGlobalBusyDialog.close();
					alert("Error en con la red");

				})}).catch( err => {
			    console.log('error');
			    sap.m.MessageToast.show(errorServer);
			    sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
			});
			//FIN LLAMADA ODATA

		},
		initModel: function () {

			var oModelGlobalOld = sap.ui.getCore().getModel();

			sap.ui.getCore().setModel(null);

			var oModelGlobal = new JSONModel({
				Ip: oModelGlobalOld.oData.Ip,
				IpSharepoint: oModelGlobalOld.oData.IpSharepoint,
				UserId: oModelGlobalOld.oData.UserId,
				client:  oModelGlobalOld.oData.client,
				Language: oModelGlobalOld.oData.Language,
				SapPassword: oModelGlobalOld.oData.SapPassword,
				SapUser: oModelGlobalOld.oData.SapUser,
				CajaNueva: {
					Proveedoresvector: {
						Proveedor: "",
						Descripcion: "",
						Embalador: ""
					}
				},
				ListadoCajas: {
					CajasVector: {
						Entrega: "",
						Pedido: "",
						PosPed: "",
						Valvula: "",
						Ump: "",
						Lognumber: ""
					}
				},
				CajaSeleccionada: {
					CodigoQr: "",
					Ump: "",
					Entrega: "",
					Lognumber: ""
				},
				PropiedadesCaja: {
					Entrega: "",
					Ump: "",
					UmpInterior: "",
					MatEmbalaje: "",
					Socio: "",
					Componentes: "",
					Pedido: "",
					Destino: "",
					Transporte: "",
					Ubicacion: "",
					Dimension: "",
					ItemPed: "",
					Valvula: "",
					Kit: "",
					Peso: "",
					LogNumber: ""
				},
				PesoActualizado: {
					Ump: "",
					Peso: "",
					Lognumber: "",
					Usuario: ""
				},
				CerrarCaja: {
					Motivo: {

					},
					Ubicacion: {

					},
					ProveedoresMadero: {
						Proveedor: "",
						Descripcion: "",
						Embalador: ""
					},
					Observaciones: "",
					PesoTotal: ""
				},
				NuevaCaja: "",
				scanning: true

			});
			sap.ui.getCore().setModel(oModelGlobal);
		},

		checkError: function (codError) {

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var errorServer = oResourceBundle.getText("error_connection_server");
			var list_box_no_errors = oResourceBundle.getText("list_box_no_errors");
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
								stringMostrar = list_box_no_errors;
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
				///FIN LLAMADA ODATA
		},

		/**
		 *@memberOf Expediciones.controller.MenuPrincipal
		 */
		action: function (oEvent) {
			var that = this;

			sap.ui.getCore().getModel().setProperty("/embaladoEnProveedor", false);

			//este evento hay que publicarlo siempre?
			//cuando vayamos a listado cajas vemos si merece la pena
			if (oEvent !== undefined) {
				if (oEvent.mParameters.id.indexOf("button_goElegirCaja") !== -1) {
					var eventBus = sap.ui.getCore().getEventBus();
					sap.ui.getCore().getModel().setProperty("/NuevaCaja", true);
					sap.ui.getCore().getModel().setProperty("/nuevoEnNuevaCaja", false);
					sap.ui.getCore().getModel().setProperty("/DesdeLista", false);
					eventBus.publish("MainDetailChannel", "onNavigateEvent", sap.ui.getCore().getModel());
				} else if (oEvent.mParameters.id.indexOf("botonAjustes") !== -1) {
					var eventBus = sap.ui.getCore().getEventBus();
					eventBus.publish("canalAjustes", "navegarAjustes", sap.ui.getCore().getModel());
				} else if (oEvent.mParameters.id.indexOf("button_goReporteCajas") !== -1) {
					var eventBus = sap.ui.getCore().getEventBus();
					sap.ui.getCore().getModel().setProperty("/listaCajas",  undefined );
					sap.ui.getCore().getModel().setProperty("/NuevaCaja", false);
					sap.ui.getCore().getModel().setProperty("/nuevoEnNuevaCaja", false);
					sap.ui.getCore().getModel().setProperty("/DesdeLista", true);
					eventBus.publish("canalListadoCajas", "navegarListaCajas", sap.ui.getCore().getModel());
				}else if (oEvent.mParameters.id.indexOf("button_BuscarCaja") !== -1){
					//BeginOf JPacheco. 26.09.2023. 23APP045: en vez de ir a listado de cajas, redirijimos a buscar caja
					var oEventBus = sap.ui.getCore().getEventBus();
					oEventBus.publish("MenuPrincipal", "navegarFiltroDesdesPrincipal", sap.ui.getCore().getModel() );
				}
				//EndnOf JPacheco. 26.09.2023. 23APP045: en vez de ir a listado de cajas, redirijimos a buscar caja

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
