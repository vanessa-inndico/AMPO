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
	return Controller.extend("Expediciones.controller.NuevaCajaValvula", {
		/**
		 * Called when a controller is instantiated and its View controls (if available) are already created.
		 * Can be used to modify the View before it is displayed, to bind event handlers and do other one-time initialization.
		 * @memberOf Expediciones.view.NuevaCajaValvula
		 */
		onInit: function () {
			this.byId("page").setModel(sap.ui.getCore().getModel());
			this.onDataReceived();
		},
		/**
		 *@memberOf Expediciones.controller.NuevaCajaValvula
		 */

		 timeout: function (ms, promise) {
		  return new Promise(function(resolve, reject) {
			setTimeout(function() {
			  reject(new Error("timeout"))
			}, ms)
			promise.then(resolve, reject)
		  })
		},


		checkError: function (codError) {

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var errorServer = oResourceBundle.getText("error_connection_server");

			var list_box_user = oResourceBundle.getText("list_box_user");
			var images_confirm = oResourceBundle.getText("images_confirm");

			var stringMostrar = "";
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
						requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZCAUTILITIES_SRV/GetLogErrorSet?$filter=LogNumber eq '" + codError +
							"'",
						method: "GET"
					};
					OData.request(request,
						function (data, oEvent) { //Success Callback
							sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
							var codError = data.results[0].LogNumber;
							if (data.results[0] !== undefined) {
								stringMostrar = data.results[0].Mensaje;
							} else if (codError === "") {
								stringMostrar = list_box_user;
							}
							var dialog = new Dialog({
								title: images_confirm,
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
		},

		//Siempre que se "MUESTRA" una nueva pantalla, se ejecuta onBeforeRendering.
		//Sólo la primera vez. Pero el eventBus.suscribe hace que ya se queda grabado que cuando venga del evento elegirANuevaCanal se va a ejecutar onDataReceived.
		onBeforeRendering: function () {
			var eventBus = sap.ui.getCore()
				.getEventBus();

			// cada vez que llegue de la otra aclase se llame a la funcion
			// 1. ChannelName, 2. EventName, 3. Function to be executed, 4. Listener
			eventBus.subscribe("aValvula", "eventAValvula", this.onDataReceived, this);
			// this.onDataReceived("aValvula", "eventAValvula", sap.ui.getCore()
			// 	.getModel());

			//eventBus.subscribe("actualizarPeso", "eventoDeActualizarPeso", this.onDataReceived, this);
		},

		onDataReceived: function () {
			sap.ui.getCore().getModel().setProperty("/desembaladoEnCajaNueva", false);

			// this.byId("labelValvula_caja")
			// 	.setModel(sap.ui.getCore().getModel());
			// this.byId("listItem_valvulas").setModel(sap.ui.getCore().getModel().oData.PropiedadesCaja);
			if (sap.ui.getCore().getModel().oData.cajaAVisualizar !== undefined && sap.ui.getCore().getModel().getProperty("/nuevaUmp") !== true ) {

				//sap.ui.getCore().getModel().setProperty("/DesdeLista", true);

				this.getView().byId("labelValvula_caja").setText(sap.ui.getCore().getModel().oData.cajaAVisualizar.Ump);

				var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
				var textStr= oResourceBundle.getText("label_nueva_caja");

				var text = textStr + "(" + sap.ui.getCore().getModel().oData.cajaAVisualizar.OD8UMpIntSet.results.length + ")";

				this.getView().byId("titulo").setText(text);

				this.llamarDetallesUmp(sap.ui.getCore().getModel().oData.cajaAVisualizar.Ump);
			} else {
				var ump = sap.ui.getCore().getModel().oData.PropiedadesCaja.Ump;
				this.getView().byId("listItem_valvulas").setModel(null);
				if(ump === undefined){
					ump = sap.ui.getCore().getModel().oData.cajaAVisualizar.Ump;
				}
				this.llamarDetallesUmp(ump);
			}

		},

		llamarDetallesUmp: function(ump){

			var that = this;
			sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
			//INICIO LLAMADA ODATA
			var url = sap.ui.getCore().getModel().oData.Ip;

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var errorServer = oResourceBundle.getText("error_connection_server");

			var label_nueva_caja = oResourceBundle.getText("label_nueva_caja");

			var list_box_empty = oResourceBundle.getText("list_box_empty");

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
							

							if (parseFloat(data.Lognumber) === 0) {
								that.checkError(data.Lognumber);

							}
							if (data.OD8UMpIntSet.results[0] !== undefined) {

								var language = sap.ui.getCore().getModel().getProperty("/Language");

								// Iterar sobre los resultados para añadir DynamicTitle
								data.OD8UMpIntSet.results.forEach(function (item) {
									item.DynamicTitle = language === "EN" ? item.DescripcionTipoEn : item.DescripcionTipoEs;
                				});

								sap.ui.getCore().getModel().setProperty("/cajaAVisualizar", data);


								that.getView().byId("labelValvula_caja").setText(sap.ui.getCore().getModel().oData.cajaAVisualizar.Ump );

								that.getView().byId("titulo").setText(  label_nueva_caja + " (" + sap.ui.getCore().getModel().oData.cajaAVisualizar.OD8UMpIntSet.results.length + ")" );

								that.getView().byId("labelValvula_entrega").setText(sap.ui.getCore().getModel().oData.cajaAVisualizar.Entrega);
								that.getView().byId("labelValvula_pedido").setText(sap.ui.getCore().getModel().oData.cajaAVisualizar.Pedido);

								var array = sap.ui.getCore().getModel().oData.cajaAVisualizar.Dimension.split("x");

								if(array[0] !== ""){
									that.getView().byId("labelValvula_dimension").setText(parseFloat(array[0]).toString().concat("x").concat(parseFloat(array[1]).toString()).concat("x").concat(parseFloat(array[2]).toString()));
								}else{
									that.getView().byId("labelValvula_dimension").setText(sap.ui.getCore().getModel().oData.cajaAVisualizar.Dimension);

								}

								that.getView().byId("labelValvula_transporte").setText(sap.ui.getCore().getModel().oData.cajaAVisualizar.Transporte);


								that.getView().byId("labelValvula_ubicacion").setText(sap.ui.getCore().getModel().oData.cajaAVisualizar.Ubicacion);

								that.getView().byId("labelValvula_destino").setText(sap.ui.getCore().getModel().oData.cajaAVisualizar.Destino);

								var peso = 0;


								var pesoGuardar = "";

								var numComponentes = sap.ui.getCore().getModel().oData.cajaAVisualizar.OD8UMpIntSet.results.length;

								for ( var i = 0 ;  i < numComponentes ;  i ++){


									sap.ui.getCore().getModel().oData.cajaAVisualizar.OD8UMpIntSet.results[i].saltoLinea = "\n";

									sap.ui.getCore().getModel().oData.cajaAVisualizar.OD8UMpIntSet.results[i].PesoDos =  parseFloat(sap.ui.getCore().getModel().oData.cajaAVisualizar.OD8UMpIntSet.results[i].Peso);

									peso = sap.ui.getCore().getModel().oData.cajaAVisualizar.OD8UMpIntSet.results[i].PesoDos.toString();

									pesoGuardar = peso.replace(".", ",");

									sap.ui.getCore().getModel().oData.cajaAVisualizar.OD8UMpIntSet.results[i].PesoDos = pesoGuardar;

								}
								that.getView().byId("listItem_valvulas").setModel(null);
								that.getView().byId("listItem_valvulas").setModel(sap.ui.getCore().getModel());
								that.getView().byId("labelValvula_consecCaja").setText(sap.ui.getCore().getModel().oData.cajaAVisualizar.ConsecCaja);
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

							} else {
								sap.m.MessageToast.show(list_box_empty);
								sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);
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

		},

		//TODO: HABRIA QUE MODIFICAR ESTA FUNCION PARA QUE MODIFIQUE EL PESO.

		desembalarComponente: function (oEvent) {

			var oGlobalBusyDialog = new sap.m.BusyDialog();
			oGlobalBusyDialog.open();

			var oItem = oEvent.getSource(),
				oList = oItem.getParent();

			var that = this;

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var errorServer = oResourceBundle.getText("error_connection_server");
			var box_empty = oResourceBundle.getText("list_box_user");
			var error_unpack_component =  oResourceBundle.getText("error_unpack_component");
			var question_unpack_valve = oResourceBundle.getText("question_unpack_component");
			//var label_emptied_box = oResourceBundle.getText("label_emptied_box");
			var info_no_changes = oResourceBundle.getText("info_no_changes");
			var images_confirm = oResourceBundle.getText("images_confirm");
			var label_yes	=	oResourceBundle.getText("label_yes");
			var label_no	=	oResourceBundle.getText("label_no");

			//cambio 27-04-2023: solo se planteaba componentes de 1 digito.
			// var umpInt = sap.ui.getCore().getModel().oData.cajaAVisualizar.OD8UMpIntSet.results[oEvent.getParameters().id.substr(oEvent.getParameters().id.length -1, )].UmpInt;
			// var umpInt = sap.ui.getCore().getModel().oData.cajaAVisualizar.OD8UMpIntSet.results[oEvent.getParameters().id.split('-').pop()].UmpInt;
			var umpInt = sap.ui.getCore().getModel().oData.cajaAVisualizar.OD8UMpIntSet.results[parseInt(oEvent.getParameters().id.match(/\d+$/)[0])].UmpInt;

			var caja = that.getView().byId("labelValvula_caja").getText();

			var entrega = that.getView().byId("labelValvula_entrega").getText();

			var userId = sap.ui.getCore().getModel().oData.UserId;


			var dialog = new Dialog({
				title: images_confirm,
				type: "Message",
				content: new Text({
					text:  question_unpack_valve + " " + umpInt + "?"
				}),
				beginButton: new Button({
					text: label_yes,
					enabled: true,
					press: function () {
						// eliminar el componente en sap
						sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", true);
						//INICIO LLAMADA ODATA
						var url = sap.ui.getCore().getModel().oData.Ip;
               
            that.timeout(5000, fetch(url)).then(function(response) {
			  // process response
			//}).catch(function(error) {
			  // might be a timeout error
			//})
              
			//this.comprobarConexion(url, 0, 1000).then( image => {
			    console.log('Conexión con server SAP establecida.');

						OData.request({
								requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD5UnpackUMpSet",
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
									requestUri: sap.ui.getCore().getModel().oData.Ip + "/sap/opu/odata/sap/ZQR003_SRV/OD5UnpackUMpSet?$filter=Ump eq '" + caja + "' and UmpInterior eq '" +
										umpInt + "' &$format=json",
									method: "GET"
								};
								OData.request(request,
									function (data, oEvent) { //Success Callback
										sap.ui.getCore().getModel().setProperty("/busyIndicatorVisible", false);

										var codError = data.results[0].Lognumber;
										if (codError !== "") {
											sap.m.MessageToast.show(error_unpack_component);
											that.checkError(codError);
											oGlobalBusyDialog.close();
										} else {
											sap.ui.getCore().getModel().setProperty("/listaCajas", data.results);

											//ahora hay que actualizar la caja en SAP
											//that.recargarDatos();
											//oList.removeItem(oItem);
											if(that.getView().byId("listItem_valvulas").getItems().length === 1){
												//sap.m.MessageToast.show(label_emptied_box);
												if (sap.ui.getCore().getModel().oData.NuevaCaja){
													sap.ui.getCore().getModel().setProperty("/desembaladoEnCajaNueva", true);
												}

												that.getView().byId("button1").fireEvent("press");




											} else {
												that.llamarDetallesUmp(caja);
											}
											oGlobalBusyDialog.close();

											//that.actualizarCaja(entrega, caja, umpInt, userId, oGlobalBusyDialog);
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

						dialog.close();
					}
				}),
				endButton: new Button({
					text: label_no,
					press: function () {
						sap.m.MessageToast.show(info_no_changes);
						oGlobalBusyDialog.close();
						dialog.close();

					}
				}),
				afterClose: function () {
					dialog.destroy();
				}
			});
			dialog.open();

		},

		comprobarVuelta: function (oEvent) {

			var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
			
			var question_leave_box_empty = oResourceBundle.getText("question_leave_box_empty");
			var images_confirm = oResourceBundle.getText("images_confirm");
			var label_yes	=	oResourceBundle.getText("label_yes");
			var label_no	=	oResourceBundle.getText("label_no");
			
			var that = this;

			if (sap.ui.getCore().getModel().oData.DesdeLista) {
				this.getView().byId("buttonVueltaLista").fireEvent("press");
			}else if(sap.ui.getCore().getModel().oData.desembaladoEnCajaNueva){

				this.getView().byId("buttonVueltaMenuPrincipal").fireEvent("press");

			}  else {

				//Aquí hay que meter un diálogo: ¿Seguro que desea violver y dejar la caja abierta?
				var dialog = new Dialog({
					title: images_confirm,
					type: "Message",
					content: new Text({
						text: "¿" + question_leave_box_empty + "?"
					}),

					beginButton: new Button({
						text: label_yes,
						enabled: true,
						press: function () {

							that.getView().byId("buttonVueltaMenuPrincipal").fireEvent("press");
							dialog.close();
						}
					}),
					endButton: new Button({
						text: label_no,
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


		cogerUmpInt: function(oEvent){
			sap.ui.getCore().getModel().setProperty("/umpInteriorNueva" , sap.ui.getCore().getModel().oData.cajaAVisualizar.OD8UMpIntSet.results[oEvent.getParameters().id.substr(oEvent.getParameters().id.length -1, )].UmpInt ) ;
			sap.ui.getCore().getModel().setProperty("/pesoUmpInteriorNueva" , sap.ui.getCore().getModel().oData.cajaAVisualizar.OD8UMpIntSet.results[oEvent.getParameters().id.substr(oEvent.getParameters().id.length -1, )].Peso ) ;
			this.getView().byId("buttonCambiaPeso").fireEvent("press");
		},

		action: function (oEvent) {
			var that = this;
			var actionParameters = JSON.parse(oEvent.getSource().data("wiring").replace(/'/g, "\""));
			var eventType = oEvent.getId();
			sap.ui.getCore().getModel().setProperty("/nuevaUmp", false);
			//sap.ui.getCore().getModel().setProperty("/NuevaCaja", false);
			sap.ui.getCore().getModel().setProperty("/volverA", "");

			if (oEvent !== undefined) {
				var eventBus = sap.ui.getCore().getEventBus();

				if (oEvent.mParameters.id.indexOf("buttonIrCierre") !== -1) {

					sap.ui.getCore().getModel().setProperty("/volverA", "nuevaValvula");
					eventBus.publish("aCerrarCaja", "eventACerrarCaja", sap.ui.getCore()
						.getModel());
				} else if (oEvent.mParameters.id.indexOf("buttonNuevaUmp") !== -1) {
					//propiedad booleana para saber si tengo que 
					sap.ui.getCore().getModel().setProperty("/scanning", false);

					sap.ui.getCore().getModel().setProperty("/nuevaUmp", true);
					if ( sap.ui.getCore().getModel().oData.NuevaCaja){
						sap.ui.getCore().getModel().setProperty("/nuevoEnNuevaCaja", true);
					}else {
						sap.ui.getCore().getModel().setProperty("/nuevoEnNuevaCaja", false);
					}
					//sap.ui.getCore().getModel().setProperty("/NuevaCaja", true);
					sap.ui.getCore().getModel().setProperty("/volverA", "nuevaValvula");

					eventBus.publish("pasoAUmpInterior", "eventoPasoAUmpInterior", sap.ui.getCore().getModel());
				} else if (oEvent.mParameters.id.indexOf("buttonVueltaLista") !== -1) {
					//propiedad booleana para saber si tengo que 
					//sap.ui.getCore().getModel().setProperty("/NuevaCaja", true);
					sap.ui.getCore().getModel().setProperty("/volverA", "nuevaValvula");
					//cambio 27/04/2023 "•	Se hace el filtro, selecciono la caja, vuelvo atrás y se pierde el filtro realizado previamente "
					// sap.ui.getCore().getModel().setProperty("/listaCajas", undefined);

					eventBus.publish("canalListadoCajas", "navegarListaCajas", sap.ui.getCore().getModel());
				}else if(oEvent.mParameters.id.indexOf("buttonCambiaPeso") !== -1){
					sap.ui.getCore().getModel().setProperty("/pesoACero", false);
					eventBus.publish("pasoANuevaCaja", "eventoPasoANuevaCaja", sap.ui.getCore().getModel());

				} else if ( oEvent.mParameters.id.indexOf("buttonImageGallery") !== -1){

					
					var eventBus = sap.ui.getCore()
						.getEventBus();

					eventBus.publish("aVerValvulaAbierta", "eventaVerValvulaAbierta", sap.ui.getCore().getModel());
				}
			}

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
